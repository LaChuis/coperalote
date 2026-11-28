import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeText,
  tokenize,
  significantTokens,
  stripAccents,
  extractWeight,
  extractDay
} from '../src/assistant/normalize.js';

test('normalizeText quita acentos, signos y mayúsculas', () => {
  assert.equal(normalizeText('¿Cuánto tengo?'), 'cuanto tengo');
  assert.equal(normalizeText('BÁSCULA'), 'bascula');
  assert.equal(normalizeText('  Mermas   de  peso.  '), 'mermas de peso');
  assert.equal(normalizeText(''), '');
  assert.equal(normalizeText(null), '');
});

test('stripAccents conserva el resto de la palabra', () => {
  assert.equal(stripAccents('báscula'), 'bascula');
  assert.equal(stripAccents('Flores'), 'Flores');
});

test('tokenize separa palabras y descarta vacíos', () => {
  assert.deepEqual(tokenize('cuanto, tengo miel'), ['cuanto', 'tengo', 'miel']);
  assert.deepEqual(tokenize('   '), []);
});

test('significantTokens quita palabras vacías pero conserva las que informan', () => {
  const tokens = significantTokens('cuanto tengo de miel');
  assert.deepEqual(tokens, ['cuanto', 'tengo', 'miel']);
});

test('extractWeight reconoce kilos con y sin unidad', () => {
  assert.deepEqual(extractWeight('registre 100 kg'), { kg: 100, found: true });
  assert.deepEqual(extractWeight('fueron 50 kilos'), { kg: 50, found: true });
  assert.deepEqual(extractWeight('son 12.5 kg'), { kg: 12.5, found: true });
  assert.deepEqual(extractWeight('no hay peso'), { kg: null, found: false });
  assert.deepEqual(extractWeight('anota 40'), { kg: null, found: false });
});

test('extractDay reconoce referencias relativas', () => {
  assert.equal(extractDay('lo coseché hoy'), 'hoy');
  assert.equal(extractDay('fue ayer'), 'ayer');
  assert.equal(extractDay('mañana temprano'), 'manana');
  assert.equal(extractDay('el 5 de noviembre'), null);
});
