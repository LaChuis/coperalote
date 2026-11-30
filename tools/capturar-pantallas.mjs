/**
 * CooperaLote - Captura del HTML de todas las pantallas.
 *
 * Sirve para comprobar que un refactor de plantillas no cambia un solo pixel:
 * se renderizan las 25 pantallas con un estado determinista y se guarda el HTML
 * resultante. Comparando dos capturas se sabe si el cambio fue solo de codigo.
 *
 *   node tools/capturar-pantallas.mjs                   (imprime resumen)
 *   node tools/capturar-pantallas.mjs salida.json        (guarda)
 *   node tools/capturar-pantallas.mjs a.json b.json      (compara)
 */

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const PUERTO = Number(process.env.PUERTO || 4211);
const BASE = `http://127.0.0.1:${PUERTO}/`;
const NAVEGADORES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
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
      return readFileSync(ruta) !== null;
    } catch {
      return false;
    }
  });

  const navegador = await chromium.launch({ executablePath: ejecutable, headless: true });
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1000 } });
  await pagina.addInitScript(() => {
    try {
      localStorage.setItem('cooperalote_bienvenida_v1', '1');
    } catch {
      // Nada que hacer.
    }
  });
  await pagina.goto(BASE, { waitUntil: 'networkidle' });

  // Estado determinista: el caso base documentado en sistema.md §7.
  await pagina.evaluate(() => {
    window.CooperaLote.domain.repo.reset(() => window.CooperaLote.domain.escenarios.casoBase());
  });

  const pantallas = await pagina.evaluate(() =>
    window.CooperaLote.registro.todasLasPantallas().map((p) => p.id)
  );

  for (const id of pantallas) {
    await pagina.evaluate((pantalla) => window.CooperaLote.navigateTo(pantalla), id);
    await esperar(60);
    capturas[id] = await pagina.evaluate(() => {
      const contenedor = document.getElementById('viewContainer');
      return (contenedor?.innerHTML || '').replace(/\s+/g, ' ').trim();
    });
  }

  await navegador.close();
} catch (error) {
  console.error('Error al capturar:', error.message);
  servidor.kill();
  process.exit(1);
}

servidor.kill();

if (argumentos.length === 2) {
  const antes = JSON.parse(readFileSync(argumentos[0], 'utf8'));
  let diferencias = 0;
  for (const id of Object.keys(capturas)) {
    if (antes[id] !== capturas[id]) {
      diferencias += 1;
      console.log(`DIFERENTE: ${id}`);
    }
  }
  const faltantes = Object.keys(antes).filter((id) => !(id in capturas));
  if (faltantes.length) console.log(`AUSENTES: ${faltantes.join(', ')}`);
  console.log(
    diferencias === 0 && faltantes.length === 0
      ? `Sin diferencias: ${Object.keys(capturas).length} pantallas identicas.`
      : `${diferencias} pantalla(s) cambiaron.`
  );
  process.exit(diferencias === 0 && faltantes.length === 0 ? 0 : 1);
}

if (argumentos.length === 1) {
  writeFileSync(argumentos[0], JSON.stringify(capturas, null, 2), 'utf8');
  console.log(`Capturadas ${Object.keys(capturas).length} pantallas en ${argumentos[0]}.`);
} else {
  for (const [id, html] of Object.entries(capturas)) {
    console.log(`${id}: ${html.length} caracteres`);
  }
}
