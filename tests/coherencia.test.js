import { test } from 'node:test';
import assert from 'node:assert/strict';

import { todasLasPantallas, getPantalla } from '../src/app/registry.js';
import { BIENVENIDA, GUIDES, CONCEPTS, SCREEN_CHIPS } from '../src/assistant/corpus.js';
import { esPoseConocida } from '../src/assistant/escenas.js';
import { findViolations } from '../src/assistant/blacklist.js';
import { BEELIN_CONTEXT_HELP } from '../src/ui/interfaz.js';

test('toda pantalla del registro tiene ayuda contextual de Beely', () => {
  for (const pantalla of todasLasPantallas()) {
    const ayuda = BEELIN_CONTEXT_HELP[pantalla.id];
    assert.ok(ayuda, `La pantalla ${pantalla.id} no tiene entrada en BEELIN_CONTEXT_HELP`);
    assert.equal(esPoseConocida(ayuda.pose), true, `Pose inválida en ${pantalla.id}: ${ayuda.pose}`);
    assert.ok(ayuda.title && ayuda.title.length > 0, `Falta título en ${pantalla.id}`);
    assert.ok(ayuda.bubble && ayuda.bubble.length > 0, `Falta burbuja en ${pantalla.id}`);
    assert.ok(Array.isArray(ayuda.steps) && ayuda.steps.length > 0, `Faltan pasos en ${pantalla.id}`);
    if (ayuda.actionScreen) {
      assert.ok(
        getPantalla(ayuda.actionScreen),
        `La ayuda de ${pantalla.id} apunta a una pantalla inexistente: ${ayuda.actionScreen}`
      );
    }
  }
});

test('cada guía del corpus apunta a una pantalla registrada', () => {
  for (const [id, guia] of Object.entries(GUIDES)) {
    assert.ok(guia.titulo && guia.titulo.length > 0, id);
    assert.ok(Array.isArray(guia.pasos) && guia.pasos.length > 0, id);
    if (guia.accion?.screen) {
      assert.ok(
        getPantalla(guia.accion.screen),
        `La guía ${id} apunta a una pantalla que no está en el registro: ${guia.accion.screen}`
      );
    }
  }
});

test('las sugerencias por pantalla corresponden a pantallas existentes en el registro', () => {
  for (const [id, chips] of Object.entries(SCREEN_CHIPS)) {
    if (id === 'default') continue;
    assert.ok(getPantalla(id), `SCREEN_CHIPS define sugerencias para una pantalla inexistente: ${id}`);
    assert.ok(Array.isArray(chips) && chips.length > 0, id);
  }
});

test('el guion de bienvenida y el corpus cumplen la lista negra y usan poses del catálogo', () => {
  for (const escena of BIENVENIDA) {
    assert.equal(esPoseConocida(escena.pose), true, escena.id);
    assert.deepEqual(findViolations(escena.titulo), [], `Bienvenida título (${escena.id})`);
    assert.deepEqual(findViolations(escena.texto), [], `Bienvenida texto (${escena.id})`);
  }

  for (const [id, guia] of Object.entries(GUIDES)) {
    assert.deepEqual(findViolations(guia.titulo), [], `Guía título (${id})`);
    assert.deepEqual(findViolations(guia.aviso || ''), [], `Guía aviso (${id})`);
    for (const paso of guia.pasos) {
      assert.deepEqual(findViolations(paso), [], `Guía paso (${id})`);
    }
  }

  for (const [id, concepto] of Object.entries(CONCEPTS)) {
    assert.deepEqual(findViolations(concepto.titulo), [], `Concepto título (${id})`);
    assert.deepEqual(findViolations(concepto.texto), [], `Concepto texto (${id})`);
  }
});
