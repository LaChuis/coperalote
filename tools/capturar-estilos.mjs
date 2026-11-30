/**
 * CooperaLote - Captura de estilos computados.
 *
 * Al reordenar o partir la hoja de estilos, el HTML puede seguir igual y aun asi
 * la pantalla verse distinta: basta con que dos reglas cambien de orden.
 *
 * Esta herramienta calcula el estilo final de cada elemento de cada pantalla y
 * guarda una huella. Comparar dos capturas demuestra que el render no cambio.
 *
 *   node tools/capturar-estilos.mjs salida.json
 *   node tools/capturar-estilos.mjs antes.json despues.json
 */

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const PUERTO = Number(process.env.PUERTO || 4213);
const BASE = `http://127.0.0.1:${PUERTO}/`;
const NAVEGADORES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
];

/** Propiedades que definen lo que se ve. */
const PROPIEDADES = [
  'display',
  'position',
  'top',
  'left',
  'right',
  'bottom',
  'zIndex',
  'color',
  'backgroundColor',
  'backgroundImage',
  'opacity',
  'visibility',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'textTransform',
  'textDecorationLine',
  'whiteSpace',
  'overflow',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'borderTopWidth',
  'borderTopColor',
  'borderRadius',
  'boxShadow',
  'width',
  'height',
  'minHeight',
  'maxWidth',
  'gap',
  'flexDirection',
  'justifyContent',
  'alignItems',
  'flexWrap',
  'gridTemplateColumns',
  'objectFit'
];

function iniciarServidor() {
  return spawn(process.execPath, ['tools/serve.mjs'], {
    env: { ...process.env, PORT: String(PUERTO) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

async function esperarServidor() {
  for (let intento = 0; intento < 40; intento += 1) {
    try {
      const respuesta = await fetch(BASE);
      if (respuesta.ok) return true;
    } catch {
      await esperar(150);
    }
  }
  return false;
}

const argumentos = process.argv.slice(2);
const servidor = iniciarServidor();
let capturas = {};

try {
  if (!(await esperarServidor())) throw new Error('El servidor no respondio.');

  const ejecutable = NAVEGADORES.find((ruta) => {
    try {
      readFileSync(ruta);
      return true;
    } catch {
      return false;
    }
  });

  const navegador = await chromium.launch({ executablePath: ejecutable, headless: true });
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1000 } });

  // Sin esto, una transicion o animacion a medio camino hace que dos capturas
  // de la misma pantalla difieran y la comparacion no significa nada.
  await pagina.addInitScript(() => {
    try {
      localStorage.setItem('cooperalote_bienvenida_v1', '1');
    } catch {
      // Nada que hacer.
    }
    const estilo = document.createElement('style');
    estilo.textContent =
      '*, *::before, *::after { transition: none !important; animation: none !important; ' +
      'animation-play-state: paused !important; scroll-behavior: auto !important; }';
    const agregar = () => document.head?.appendChild(estilo);
    if (document.head) agregar();
    else document.addEventListener('DOMContentLoaded', agregar);
  });

  await pagina.goto(BASE, { waitUntil: 'networkidle' });

  await pagina.evaluate(() => {
    window.CooperaLote.domain.repo.reset(() => window.CooperaLote.domain.escenarios.casoBase());
  });

  const pantallas = await pagina.evaluate(() =>
    window.CooperaLote.registro.todasLasPantallas().map((p) => p.id)
  );

  for (const id of pantallas) {
    await pagina.evaluate((pantalla) => window.CooperaLote.navigateTo(pantalla), id);
    await esperar(60);
    capturas[id] = await pagina.evaluate((propiedades) => {
      const firma = (elemento, indice) => {
        const estilos = getComputedStyle(elemento);
        const valores = {};
        for (const propiedad of propiedades) valores[propiedad] = estilos[propiedad];
        const clase = typeof elemento.className === 'string' ? elemento.className : '';
        return `${indice}|${elemento.tagName}|${clase}|${JSON.stringify(valores)}`;
      };

      const todos = [...document.querySelectorAll('body *')].filter(
        (elemento) => !['SCRIPT', 'STYLE', 'LINK', 'META'].includes(elemento.tagName)
      );
      return todos.map((elemento, indice) => firma(elemento, indice));
    }, PROPIEDADES);
  }

  // El modo incrustado tiene reglas propias (oculta barras, cambia el armazon).
  // Sin esta pasada, sus cambios nunca se compararian.
  await pagina.goto(`${BASE}?embed=1&screen=O01`, { waitUntil: 'networkidle' });
  await esperar(120);
  capturas['__incrustado__'] = await pagina.evaluate((propiedades) => {
    const todos = [...document.querySelectorAll('body *')].filter(
      (elemento) => !['SCRIPT', 'STYLE', 'LINK', 'META'].includes(elemento.tagName)
    );
    return todos.map((elemento, indice) => {
      const estilos = getComputedStyle(elemento);
      const valores = {};
      for (const propiedad of propiedades) valores[propiedad] = estilos[propiedad];
      const clase = typeof elemento.className === 'string' ? elemento.className : '';
      return `${indice}|${elemento.tagName}|${clase}|${JSON.stringify(valores)}`;
    });
  }, PROPIEDADES);

  await navegador.close();
} catch (error) {
  console.error('Error al capturar estilos:', error.message);
  servidor.kill();
  process.exit(1);
}

servidor.kill();

if (argumentos.length === 2) {
  const antes = JSON.parse(readFileSync(argumentos[0], 'utf8'));
  let diferencias = 0;
  let elementos = 0;
  for (const id of Object.keys(capturas)) {
    const listaAntes = antes[id] || [];
    const listaAhora = capturas[id];
    if (listaAntes.length !== listaAhora.length) {
      console.log(`DIFERENTE (numero de elementos): ${id}`);
      diferencias += 1;
      continue;
    }
    for (let i = 0; i < listaAhora.length; i += 1) {
      elementos += 1;
      if (listaAntes[i] !== listaAhora[i]) {
        console.log(`DIFERENTE: ${id} · elemento ${i}`);
        const a = JSON.parse(listaAntes[i].slice(listaAntes[i].indexOf('|{') + 1));
        const b = JSON.parse(listaAhora[i].slice(listaAhora[i].indexOf('|{') + 1));
        for (const clave of Object.keys(b)) {
          if (a[clave] !== b[clave]) {
            console.log(`   ${clave}: ${a[clave]}  ->  ${b[clave]}`);
          }
        }
        diferencias += 1;
        if (diferencias > 12) break;
      }
    }
    if (diferencias > 12) break;
  }
  console.log(
    diferencias === 0
      ? `Sin diferencias de estilo: ${elementos} elementos comparados.`
      : `${diferencias} elemento(s) con estilos distintos.`
  );
  process.exit(diferencias === 0 ? 0 : 1);
}

if (argumentos.length === 1) {
  writeFileSync(argumentos[0], JSON.stringify(capturas), 'utf8');
  const total = Object.values(capturas).reduce((suma, lista) => suma + lista.length, 0);
  console.log(`Capturados los estilos de ${total} elementos en ${argumentos[0]}.`);
} else {
  console.log('Uso: capturar-estilos.mjs salida.json | antes.json despues.json');
}
