/**
 * CooperaLote - Prueba del texto de la interfaz.
 *
 * El sistema no certifica miel, no inventa normas tecnicas, no garantiza
 * resultados y no expone datos personales en la vista publica (arquitectura.md,
 * "Limites de responsabilidad"; sistema.md §3 y §6).
 *
 * El asistente conversacional ya lo vigila con su lista negra. Esta prueba
 * extiende esa vigilancia al texto que la persona usuaria lee en las pantallas:
 * si las reglas valen para el asistente, valen para los rotulos.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { hallazgos } from '../tools/auditar-texto.mjs';

test('el texto de la interfaz no rompe las reglas del sistema', () => {
  const resumen = hallazgos
    .map((hallazgo) => `${hallazgo.archivo}:${hallazgo.linea} [${hallazgo.regla}] ${hallazgo.texto}`)
    .join('\n');
  assert.equal(hallazgos.length, 0, `El texto de la interfaz rompe reglas:\n${resumen}`);
});

test('no se afirma que el sistema certifique ni que garantir resultados', () => {
  const prohibido = [
    'Grado Exportación',
    'grado de exportación',
    '100% pura',
    '100% miel pura',
    'Norma EU',
    'SHA-256',
    'Báscula Torrey',
    'Trazabilidad total',
    'certificación física',
    'certificados sanitarios'
  ];

  const raiz = join(process.cwd());

  const recorrer = (ruta, salida) => {
    for (const entrada of readdirSync(ruta)) {
      if (entrada === 'node_modules' || entrada === '.git') continue;
      const completa = join(ruta, entrada);
      if (statSync(completa).isDirectory()) recorrer(completa, salida);
      else if (/\.(js|html)$/.test(entrada)) salida.push(completa);
    }
  };

  const archivos = [];
  recorrer(join(raiz, 'src'), archivos);
  archivos.push(join(raiz, 'index.html'));

  const ofensas = [];
  for (const ruta of archivos) {
    const relativa = relative(raiz, ruta).split('\\').join('/');
    if (relativa.startsWith('src/assistant/')) continue;
    const contenido = readFileSync(ruta, 'utf8');
    for (const frase of prohibido) {
      if (contenido.toLowerCase().includes(frase.toLowerCase())) {
        ofensas.push(`${relativa}: "${frase}"`);
      }
    }
  }

  assert.deepEqual(ofensas, [], `Afirmaciones prohibidas en la interfaz:\n${ofensas.join('\n')}`);
});
