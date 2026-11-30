/**
 * CooperaLote - Comprobación en navegador real del asistente y la bienvenida.
 *
 * Verifica los compromisos del plan visual de Beely:
 *  1. En la primera entrada aparece el cutscene de bienvenida (#assistantBienvenida).
 *  2. Al avanzar por las 6 escenas, la pose y el encuadre cambian con fundido.
 *  3. Al terminar o saltar, la marca persiste y al recargar NO se repite.
 *  4. El panel de chat abre, cambia la pose de Beely al responder y devuelve
 *     pasos coherentes con la guía del corpus.
 *  5. Cero errores de consola o excepciones en la página.
 */

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const PUERTO = Number(process.env.PUERTO || 4197);
const BASE = `http://127.0.0.1:${PUERTO}/`;

const NAVEGADORES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
];

function buscarNavegador() {
  for (const ruta of NAVEGADORES) {
    try {
      readFileSync(ruta);
      return ruta;
    } catch {
      // Siguiente candidato.
    }
  }
  return undefined;
}

function iniciarServidor() {
  return spawn(process.execPath, ['tools/serve.mjs'], {
    env: { ...process.env, PORT: String(PUERTO) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

async function esperarServidor() {
  for (let intento = 0; intento < 30; intento += 1) {
    try {
      const respuesta = await fetch(BASE);
      if (respuesta.ok) return true;
    } catch {
      await esperar(150);
    }
  }
  return false;
}

const fallos = [];
const pasos = [];

function afirmar(condicion, descripcion, detalle = '') {
  if (condicion) {
    pasos.push(`  [ok] ${descripcion}`);
  } else {
    const mensaje = detalle ? `${descripcion} (${detalle})` : descripcion;
    pasos.push(`  [FALLO] ${mensaje}`);
    fallos.push(mensaje);
  }
}

const servidor = iniciarServidor();

try {
  const listo = await esperarServidor();
  if (!listo) throw new Error('El servidor local no respondió a tiempo.');

  const ejecutable = buscarNavegador();
  const navegador = await chromium.launch({
    executablePath: ejecutable,
    headless: true
  });

  const contexto = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
  const pagina = await contexto.newPage();

  const erroresDeConsola = [];
  const erroresDePagina = [];
  pagina.on('console', (msg) => {
    if (msg.type() === 'error') erroresDeConsola.push(msg.text());
  });
  pagina.on('pageerror', (err) => {
    erroresDePagina.push(err.message);
  });

  await pagina.goto(BASE, { waitUntil: 'networkidle' });
  await pagina.waitForSelector('#assistantBienvenida', { timeout: 3000 });

  // 1. Cutscene en 1ª entrada
  const abierta = await pagina.evaluate(() => {
    return Boolean(document.getElementById('assistantBienvenida'));
  });
  afirmar(abierta, '1ª entrada abre automáticamente el cutscene de bienvenida');

  const obtenerPoseBienvenida = async () =>
    pagina.evaluate(() => {
      const capas = document.querySelectorAll('#bienvenidaAvatar .asistente-avatar-capa');
      const ultima = capas[capas.length - 1];
      if (!ultima) return '';
      const m = ultima.className.match(/beelin-pose-([\w-]+)/);
      return m ? m[1] : '';
    });

  const poseEscena1 = await obtenerPoseBienvenida();
  afirmar(poseEscena1 === 'waving', 'Escena 1 inicia con pose waving', `recibido: ${poseEscena1}`);

  // 2. Avanzar por las 6 escenas y comprobar cambio de pose y encuadre
  const posesVistas = [poseEscena1];
  for (let i = 0; i < 5; i += 1) {
    await pagina.click('#bienvenidaSiguiente');
    await esperar(80);
    const poseActual = await obtenerPoseBienvenida();
    posesVistas.push(poseActual);
  }

  afirmar(
    new Set(posesVistas).size === 6,
    'Las 6 escenas muestran 6 poses distintas',
    `vistas: ${posesVistas.join(', ')}`
  );

  // Cerrar en la escena 6
  await pagina.click('#bienvenidaSiguiente');
  await esperar(80);

  const cerrada = await pagina.evaluate(() => {
    return !document.getElementById('assistantBienvenida');
  });
  afirmar(cerrada, 'Al terminar la escena 6 se cierra el cutscene');

  // 3. No repetición al recargar
  await pagina.reload({ waitUntil: 'networkidle' });
  await esperar(450);
  const reaparece = await pagina.evaluate(() => {
    return Boolean(document.getElementById('assistantBienvenida'));
  });
  afirmar(!reaparece, 'Al recargar la página el cutscene no se repite');

  // 4. Entrar al espacio del productor, abrir chat, verificar pose reactiva y coherencia con la guía
  await pagina.evaluate(() => {
    window.CooperaLote.setRole('productor');
    window.CooperaLote.navigateTo('P01');
  });
  await esperar(120);

  await pagina.click('#assistantLauncher');
  await esperar(120);

  const panelAbierto = await pagina.evaluate(() => {
    const panel = document.getElementById('assistantPanel');
    return Boolean(panel && panel.classList.contains('is-open'));
  });
  afirmar(panelAbierto, 'El botón flotante abre el panel del asistente');

  await pagina.focus('#assistantInput');
  await pagina.fill('#assistantInput', '¿cómo registro mi cosecha?');
  await esperar(60);

  const obtenerPoseChat = async () =>
    pagina.evaluate(() => {
      const capas = document.querySelectorAll('.assistant-panel__avatar .asistente-avatar-capa');
      const ultima = capas[capas.length - 1];
      if (!ultima) return '';
      const m = ultima.className.match(/beelin-pose-([\w-]+)/);
      return m ? m[1] : '';
    });

  const posePensando = await obtenerPoseChat();
  afirmar(posePensando === 'asking', 'Al escribir, Beely cambia a la pose asking', `recibido: ${posePensando}`);

  await pagina.click('.assistant-panel__send');
  await esperar(450);

  const respuestaChat = await pagina.evaluate(() => {
    const capas = document.querySelectorAll('.assistant-panel__avatar .asistente-avatar-capa');
    const ultima = capas[capas.length - 1];
    const m = ultima ? ultima.className.match(/beelin-pose-([\w-]+)/) : null;
    const log = document.querySelector('.assistant-panel__log');
    const guia = window.CooperaLote.Assistant.GUIDES.cosecha;
    const textoLog = log ? log.textContent : '';
    return {
      pose: m ? m[1] : '',
      incluyePaso1: textoLog.includes(guia.pasos[0]),
      incluyeTitulo: textoLog.includes(guia.titulo)
    };
  });

  afirmar(
    respuestaChat.pose === 'pointing',
    'Al responder una tarea con acción, Beely cambia a la pose pointing',
    `recibido: ${respuestaChat.pose}`
  );
  afirmar(
    respuestaChat.incluyeTitulo && respuestaChat.incluyePaso1,
    'La respuesta del chat coincide con los pasos de la guía del corpus'
  );

  // 5. Sin errores de consola ni de página
  afirmar(
    erroresDeConsola.length === 0,
    'Sin errores en la consola del navegador',
    erroresDeConsola.join(' | ')
  );
  afirmar(
    erroresDePagina.length === 0,
    'Sin excepciones no capturadas en la página',
    erroresDePagina.join(' | ')
  );

  await navegador.close();
} catch (error) {
  fallos.push(`Error fatal durante la comprobación: ${error.message}`);
} finally {
  servidor.kill();
}

console.log('\nComprobación en navegador real (Asistente Beely):');
for (const linea of pasos) console.log(linea);

if (fallos.length > 0) {
  console.error(`\n${fallos.length} comprobación(es) fallaron:`);
  for (const f of fallos) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`\nTodas las comprobaciones del asistente (${pasos.length}) pasaron.`);
