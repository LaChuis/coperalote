/**
 * CooperaLote - Comprobacion del prototipo en un navegador real.
 *
 * Levanta el servidor estatico, abre la aplicacion en Chromium y ejecuta el
 * guion de docs/guia-mini-prueba.md. Comprueba que no haya errores de consola,
 * que los folios canónicos aparezcan en pantalla y que la bitacora registre la
 * actividad comercial.
 *
 *   node tools/comprobar-navegador.mjs
 */

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const PUERTO = Number(process.env.PUERTO || 4199);
const BASE = `http://127.0.0.1:${PUERTO}/`;
const NAVEGADORES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'
];

function iniciarServidor() {
  const proceso = spawn(process.execPath, ['tools/serve.mjs'], {
    env: { ...process.env, PORT: String(PUERTO) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  return proceso;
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

const pasos = [];
function registrar(ok, mensaje) {
  pasos.push({ ok, mensaje });
  console.log(`${ok ? 'OK  ' : 'FALLA'} ${mensaje}`);
}

const servidor = iniciarServidor();
const errores = [];

try {
  if (!(await esperarServidor())) {
    throw new Error('El servidor de desarrollo no respondio.');
  }

  const ejecutable = NAVEGADORES.find((ruta) => existsSync(ruta));

  const navegador = await chromium.launch({
    executablePath: ejecutable,
    headless: true
  });

  const contexto = await navegador.newContext({ viewport: { width: 1440, height: 1000 } });
  const pagina = await contexto.newPage();

  pagina.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(`consola: ${mensaje.text()}`);
  });
  pagina.on('pageerror', (error) => errores.push(`pagina: ${error.message}`));
  pagina.on('response', (respuesta) => {
    if (respuesta.status() >= 400) {
      errores.push(`http ${respuesta.status()}: ${respuesta.url()}`);
    }
  });
  pagina.on('requestfailed', (solicitud) => {
    errores.push(`fallo: ${solicitud.url()} (${solicitud.failure()?.errorText})`);
  });

  await pagina.addInitScript(() => {
    try {
      localStorage.setItem('cooperalote_bienvenida_v1', '1');
    } catch {
      // Nada que hacer.
    }
  });

  await pagina.goto(BASE, { waitUntil: 'networkidle' });

  registrar(
    (await pagina.locator('input[type="password"]').count()) > 0,
    'La pantalla de acceso se dibuja'
  );
  registrar(
    await pagina.evaluate(() => Boolean(window.CooperaLote && window.CooperaLote.domain)),
    'El puente de dominio carga en el navegador'
  );

  // Paso 1: acceso
  await pagina.evaluate(() => window.CooperaLote.navigateTo('A02'));
  registrar(
    (await pagina.locator('#currentScreenTitle').textContent()).includes('Elegir'),
    'A02 muestra la seleccion de espacio'
  );

  // Paso 2: espacio propio
  await pagina.evaluate(() => window.CooperaLote.switchWorkspace('productor'));
  await pagina.evaluate(() => window.CooperaLote.navigateTo('P01'));
  registrar(
    (await pagina.locator('#currentScreenTitle').textContent()).includes('resumen'),
    'P01 muestra el resumen del productor'
  );

  // Paso 3: registrar produccion
  await pagina.evaluate(() => window.CooperaLote.navigateTo('P02'));
  await pagina.fill('#inputCosechaKg', '100');
  await pagina.fill('#cosechaFecha', '05 nov 2026');
  const diagnostico = await pagina.evaluate(() => {
    const form = document.querySelector('#viewContainer form');
    const campos = form
      ? [...form.querySelectorAll('input, select, textarea')].map((c) => ({
          id: c.id,
          name: c.name,
          value: c.value,
          valido: c.checkValidity(),
          mensaje: c.validationMessage
        }))
      : [];
    return { hayForm: Boolean(form), valido: form ? form.checkValidity() : null, campos };
  });
  registrar(
    diagnostico.hayForm && diagnostico.valido,
    `El formulario de produccion es valido (campos: ${JSON.stringify(diagnostico.campos)})`
  );
  await pagina.evaluate(() => {
    window.__llamado = 0;
    const original = window.CooperaLote.submitNuevaCosecha;
    window.CooperaLote.submitNuevaCosecha = function (...args) {
      window.__llamado += 1;
      return original.apply(this, args);
    };
  });
  await pagina.click('button:has-text("Revisar y confirmar")');
  await pagina.waitForTimeout(400);
  const llamadas = await pagina.evaluate(() => window.__llamado);
  const avisoCosecha = await pagina.locator('#appToast').textContent();
  registrar(
    (await pagina.locator('#modalBody').textContent()).includes('PROD-0001'),
    `La produccion se registra con el folio canonico PROD-0001 (llamadas: ${llamadas}, aviso: "${avisoCosecha}")`
  );
  if ((await pagina.locator('#modalFooter .btn-secondary').count()) > 0) {
    await pagina.click('#modalFooter .btn-secondary');
  }

  // Paso 4: preparar entrega
  await pagina.evaluate(() => window.CooperaLote.navigateTo('P03'));
  await pagina.fill('#inputEntregaKg', '100');
  await pagina.click('button:has-text("Generar remisión")');
  await pagina.waitForTimeout(400);
  registrar(
    (await pagina.locator('body').textContent()).includes('ENT-0001'),
    'La entrega se genera con el folio canonico ENT-0001'
  );

  // Paso 5: recepcion en bascula
  await pagina.evaluate(() => window.CooperaLote.switchWorkspace('organizacion'));
  await pagina.evaluate(() => window.CooperaLote.navigateTo('O03'));
  await pagina.waitForTimeout(300);
  const botonesConfirmar = pagina.locator('button[id^="btnConfirmBascula"]');
  registrar((await botonesConfirmar.count()) > 0, 'O03 ofrece la confirmacion de recepcion');
  if ((await botonesConfirmar.count()) > 0) {
    await botonesConfirmar.first().click();
    await pagina.waitForTimeout(400);
    registrar(
      (await pagina.locator('#modalBody').textContent()).includes('LOT-0001'),
      'La recepcion forma el lote canonico LOT-0001'
    );
    await pagina.click('#modalFooter .btn-secondary');
  }

  // Paso 6: recorrido comercial
  await pagina.evaluate(() => window.CooperaLote.switchWorkspace('comercial'));
  await pagina.evaluate(() => window.CooperaLote.navigateTo('V04'));
  await pagina.waitForTimeout(300);
  await pagina.fill('#v04Unidades', '40');
  await pagina.fill('#v04PrecioUnit', '90');
  await pagina.click('button[data-action="new-pedido"]');
  await pagina.waitForTimeout(400);
  registrar(
    (await pagina.locator('body').textContent()).includes('PED-0001'),
    'El pedido se genera con el folio canonico PED-0001'
  );

  await pagina.evaluate(() => window.CooperaLote.navigateTo('V05'));
  await pagina.waitForTimeout(300);
  const botonesDespacho = pagina.locator('button[data-action="confirm-despacho"]');
  if ((await botonesDespacho.count()) > 0) {
    await botonesDespacho.first().click();
    await pagina.waitForTimeout(400);
  }
  const salidas = await pagina.evaluate(() =>
    (window.CooperaLote.getStore().organizacion.salidasHistorial || []).map((s) => s.id)
  );
  registrar(salidas.includes('SAL-0001'), `La salida se registra con el folio canonico SAL-0001 (${salidas.join(', ')})`);

  // El folio de salida debe verse en pantalla, no solo existir en el estado.
  await pagina.evaluate(() => window.CooperaLote.navigateTo('V03'));
  await pagina.waitForTimeout(250);
  registrar(
    (await pagina.locator('#viewContainer').textContent()).includes('SAL-0001'),
    'V03 muestra el folio de salida en la entrega'
  );
  await pagina.evaluate(() => window.CooperaLote.navigateTo('V05'));
  await pagina.waitForTimeout(250);
  registrar(
    (await pagina.locator('#viewContainer').textContent()).includes('SAL-0001'),
    'V05 muestra el folio de salida al volver al pedido despachado'
  );

  await pagina.evaluate(() => window.CooperaLote.navigateTo('V06'));
  await pagina.waitForTimeout(300);
  const botonesCobro = pagina.locator('button[data-action="register-payment"]');
  if ((await botonesCobro.count()) > 0) {
    await pagina.fill('#v06ImporteInput', '1800');
    await botonesCobro.first().click();
    await pagina.waitForTimeout(400);
  }
  registrar(
    (await pagina.locator('body').textContent()).includes('1,800'),
    'El cobro de 1,800.00 MXN queda registrado'
  );

  // Paso 7: bitacora
  await pagina.evaluate(() => window.CooperaLote.switchWorkspace('organizacion'));
  await pagina.evaluate(() => window.CooperaLote.navigateTo('C03b'));
  await pagina.waitForTimeout(400);
  const bitacora = await pagina.locator('#viewContainer').textContent();
  registrar(bitacora.includes('Cobro registrado'), 'La bitacora registra el cobro');
  registrar(bitacora.includes('Salida vinculada a pedido'), 'La bitacora registra la salida');
  registrar(bitacora.includes('Pedido confirmado'), 'La bitacora registra el pedido');

  // La cadena de saldos
  await pagina.evaluate(() => window.CooperaLote.navigateTo('O05'));
  await pagina.waitForTimeout(300);
  const inventario = await pagina.locator('#viewContainer').textContent();
  registrar(inventario.includes('80.00'), 'El inventario muestra 80.00 kg tras el despacho');

  // Comprobacion de estilos: la hoja debe seguir aplicandose tras la limpieza
  const estilos = await pagina.evaluate(() => {
    const estilos = getComputedStyle(document.body);
    const lateral = document.getElementById('appSidebar');
    const boton = document.querySelector('#viewContainer .btn-primary');
    const estiloBoton = boton ? getComputedStyle(boton) : null;
    return {
      fondo: estilos.backgroundColor,
      lateral: lateral ? getComputedStyle(lateral).width : null,
      botonColor: estiloBoton ? estiloBoton.backgroundColor : null,
      botonImagen: estiloBoton ? estiloBoton.backgroundImage : null,
      botonFuente: boton ? getComputedStyle(boton).fontFamily : null,
      hojaAplicada: [...document.styleSheets].some((hoja) => {
        try {
          return hoja.cssRules.length > 50;
        } catch {
          return false;
        }
      })
    };
  });
  registrar(estilos.hojaAplicada, 'La hoja de estilos se aplica sin errores de sintaxis');
  registrar(
    estilos.lateral === '280px',
    `El ancho del menu lateral coincide con el token (${estilos.lateral})`
  );
  registrar(
    estilos.botonColor !== 'rgba(0, 0, 0, 0)' || estilos.botonImagen !== 'none',
    `Los botones primarios conservan su fondo (${estilos.botonColor} / ${estilos.botonImagen})`
  );
  registrar(
    /Inter|JetBrains|Plus Jakarta/.test(estilos.botonFuente || ''),
    `Las tipografias del sistema se aplican (${estilos.botonFuente})`
  );

  // Todas las pantallas: cada identificador del registro debe dibujarse sin
  // errores y con contenido. Es la red que permite refactorizar con confianza.
  const pantallas = await pagina.evaluate(() => {
    const registro = window.CooperaLote.registro;
    return registro ? registro.todasLasPantallas().map((p) => ({ id: p.id, rol: p.rol })) : [];
  });

  const erroresPantalla = [];
  pagina.on('pageerror', (error) => erroresPantalla.push(error.message));

  const vacias = [];
  for (const pantalla of pantallas) {
    await pagina.evaluate((id) => window.CooperaLote.navigateTo(id), pantalla.id);
    await pagina.waitForTimeout(120);
    const estado = await pagina.evaluate(() => {
      const contenedor = document.getElementById('viewContainer');
      return {
        largo: (contenedor?.textContent || '').trim().length,
        html: (contenedor?.innerHTML || '').length
      };
    });
    if (estado.largo < 40 || estado.html < 200) {
      vacias.push(`${pantalla.id} (${estado.largo} caracteres)`);
    }
  }
  registrar(vacias.length === 0, `Las ${pantallas.length} pantallas dibujan contenido${vacias.length ? `: ${vacias.join(', ')}` : ''}`);
  registrar(
    erroresPantalla.length === 0,
    `Ninguna pantalla genera errores en consola${erroresPantalla.length ? `: ${erroresPantalla.join(' | ')}` : ''}`
  );

  await navegador.close();
} catch (error) {
  errores.push(`ejecucion: ${error.message}`);
} finally {
  servidor.kill();
}

if (errores.length > 0) {
  console.log('\nErrores detectados:');
  for (const error of errores) console.log(`  - ${error}`);
}

const fallidas = pasos.filter((paso) => !paso.ok);
console.log(`\n${pasos.length - fallidas.length}/${pasos.length} comprobaciones correctas`);

process.exit(fallidas.length === 0 && errores.length === 0 ? 0 : 1);
