/**
 * CooperaLote - Pruebas del contrato de delegacion.
 *
 * Blindan la migracion de los manejadores en linea a atributos declarativos:
 *  - No debe volver a aparecer un onclick que invoque window.CooperaLote.
 *  - Toda accion usada en el codigo debe existir en el contrato.
 *  - Toda accion del contrato debe estar usada en el codigo (si no, sobra).
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ACCIONES, FORMULARIOS } from '../src/app/acciones.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

function archivosConMarkup() {
  const encontrados = [];
  const visitar = (carpeta) => {
    if (!existsSync(carpeta)) return;
    for (const entrada of readdirSync(carpeta)) {
      if (entrada === 'node_modules' || entrada === '.git') continue;
      const ruta = join(carpeta, entrada);
      if (statSync(ruta).isDirectory()) {
        visitar(ruta);
      } else if (/\.(js|html)$/.test(entrada)) {
        encontrados.push(ruta);
      }
    }
  };
  visitar(join(RAIZ, 'js'));
  visitar(join(RAIZ, 'src'));
  encontrados.push(join(RAIZ, 'index.html'));
  return encontrados;
}

const ARCHIVOS = archivosConMarkup();
const CONTENIDO = ARCHIVOS.map((ruta) => ({
  ruta: relative(RAIZ, ruta),
  texto: readFileSync(ruta, 'utf8')
}));

test('no quedan manejadores en linea que invoquen window.CooperaLote', () => {
  const remanentes = [];
  for (const archivo of CONTENIDO) {
    for (const linea of archivo.texto.split('\n')) {
      const limpio = linea.trim();
      if (limpio.startsWith('*') || limpio.startsWith('//')) continue;
      const encontrados = linea.match(/on(click|input|change|submit)="[^"]*window\.CooperaLote[^"]*"/g);
      if (encontrados) remanentes.push(`${archivo.ruta}: ${encontrados.join(' | ')}`);
    }
  }
  assert.deepEqual(remanentes, [], `Manejadores en linea remanentes:\n${remanentes.join('\n')}`);
});

test('toda accion declarada en el codigo existe en el contrato', () => {
  const usadas = new Set();
  for (const archivo of CONTENIDO) {
    for (const coincidencia of archivo.texto.matchAll(/data-action="([^"]+)"/g)) {
      usadas.add(coincidencia[1]);
    }
  }
  const desconocidas = [...usadas].filter((accion) => !ACCIONES[accion]);
  assert.deepEqual(
    desconocidas,
    [],
    `Acciones usadas pero no declaradas en src/app/acciones.js: ${desconocidas.join(', ')}`
  );
});

test('toda accion del contrato se usa en el codigo', () => {
  const usadas = new Set();
  for (const archivo of CONTENIDO) {
    for (const coincidencia of archivo.texto.matchAll(/data-action="([^"]+)"/g)) {
      usadas.add(coincidencia[1]);
    }
  }
  const sinUso = Object.keys(ACCIONES).filter((accion) => !usadas.has(accion));
  assert.deepEqual(
    sinUso,
    [],
    `Acciones del contrato que nadie invoca: ${sinUso.join(', ')}`
  );
});

test('todo formulario declarado en el codigo existe en el contrato', () => {
  const usados = new Set();
  for (const archivo of CONTENIDO) {
    for (const coincidencia of archivo.texto.matchAll(/data-form="([^"]+)"/g)) {
      usados.add(coincidencia[1]);
    }
  }
  const desconocidos = [...usados].filter((formulario) => !FORMULARIOS[formulario]);
  assert.deepEqual(
    desconocidos,
    [],
    `Formularios usados pero no declarados: ${desconocidos.join(', ')}`
  );
});

test('todo formulario del contrato se usa en el codigo', () => {
  const usados = new Set();
  for (const archivo of CONTENIDO) {
    for (const coincidencia of archivo.texto.matchAll(/data-form="([^"]+)"/g)) {
      usados.add(coincidencia[1]);
    }
  }
  const sinUso = Object.keys(FORMULARIOS).filter((formulario) => !usados.has(formulario));
  assert.deepEqual(sinUso, [], `Formularios del contrato que nadie usa: ${sinUso.join(', ')}`);
});

test('las acciones que reciben identificador los declara con data-id', () => {
  const conIdentificador = [
    'open-vincular-productor',
    'open-productor-ficha',
    'confirm-despacho',
    'register-payment',
    'activate-space',
    'sync-offline-record',
    'toggle-sidebar-group'
  ];
  for (const archivo of CONTENIDO) {
    for (const coincidencia of archivo.texto.matchAll(/data-action="([^"]+)"/g)) {
      if (!conIdentificador.includes(coincidencia[1])) continue;
      const elemento = coincidencia[0];
      const completo = archivo.texto.slice(coincidencia.index, coincidencia.index + 400);
      assert.ok(
        /data-id="/.test(completo.split('>')[0]),
        `${archivo.ruta}: la acción ${coincidencia[1]} debe declarar data-id`
      );
      assert.ok(elemento.length > 0);
    }
  }
});
