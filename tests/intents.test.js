import { test } from 'node:test';
import assert from 'node:assert/strict';

import { matchIntent, availableIntents } from '../src/assistant/intents.js';
import { INTENTS } from '../src/assistant/lexicon.js';

const CASOS = [
  ['cuánto tengo', 'saldo_propio'],
  ['cuanto tengo de miel', 'saldo_propio'],
  ['¿Cuánto hay en bodega?', 'saldo_bodega'],
  ['cómo va mi entrega', 'estado_entrega'],
  ['¿qué pendientes tengo?', 'pendientes'],
  ['tengo un conflicto', 'conflicto'],
  ['no hay señal aquí', 'sin_conexion'],
  ['cómo registro mi cosecha', 'tarea_cosecha'],
  ['¿cómo entrego mi miel?', 'tarea_entrega'],
  ['necesito la báscula', 'tarea_bascula'],
  ['cómo formo un lote', 'tarea_lote'],
  ['quiero levantar un pedido', 'tarea_pedido'],
  ['cómo registro un cobro', 'tarea_cobro'],
  ['quiero adjuntar evidencia', 'tarea_evidencia'],
  ['cómo comparto el lote', 'tarea_qr'],
  ['necesito un reporte en csv', 'tarea_reporte'],
  ['quién tiene permisos aquí', 'tarea_equipo'],
  ['qué es un lote', 'concepto_lote'],
  ['diferencia entre comprometido y disponible', 'concepto_disponible'],
  ['qué significa provisional', 'concepto_provisional'],
  ['qué es una diferencia por revisar', 'concepto_diferencia'],
  ['qué muestra el qr', 'concepto_trazabilidad'],
  ['cómo funcionan los permisos', 'concepto_permisos'],
  ['hola', 'saludo'],
  ['qué puedes hacer', 'ayuda_general'],
  ['quiero hablar con una persona', 'escalar']
];

test('el motor reconoce las frases del catálogo', () => {
  for (const [frase, esperado] of CASOS) {
    const resultado = matchIntent(frase);
    assert.equal(resultado.id, esperado, `frase: "${frase}"`);
    assert.ok(resultado.confidence > 0, `frase: "${frase}"`);
  }
});

test('el motor no depende de acentos ni de mayúsculas', () => {
  assert.equal(matchIntent('¿CUÁNTO TENGO?').id, 'saldo_propio');
  assert.equal(matchIntent('bascula').id, 'tarea_bascula');
});

test('una pregunta sin sentido cae en sin_match', () => {
  const resultado = matchIntent('zxqwertyuiop');
  assert.equal(resultado.id, 'sin_match');
  assert.equal(resultado.confidence, 0);
});

test('un texto vacío devuelve la intención vacía', () => {
  assert.equal(matchIntent('   ').id, 'vacio');
});

test('las intenciones se filtran por espacio activo', () => {
  const productor = matchIntent('¿cuánto hay en bodega?', { spaces: ['productor'] });
  assert.equal(productor.id, 'sin_match');

  const organizacion = matchIntent('¿cuánto hay en bodega?', { spaces: ['organizacion'] });
  assert.equal(organizacion.id, 'saldo_bodega');
});

test('el espacio de acceso no filtra intenciones', () => {
  const resultado = matchIntent('¿cuánto tengo?', { spaces: null });
  assert.equal(resultado.id, 'saldo_propio');
});

test('availableIntents respeta los espacios permitidos', () => {
  const ids = availableIntents(['productor']).map((item) => item.id);
  assert.ok(ids.includes('tarea_cosecha'));
  assert.ok(!ids.includes('tarea_cobro'));
});

test('el catálogo no tiene identificadores repetidos', () => {
  const ids = INTENTS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('cada intención declara espacios válidos', () => {
  const validos = ['productor', 'organizacion', 'comercial', 'gestion'];
  for (const intent of INTENTS) {
    assert.ok(Array.isArray(intent.spaces) && intent.spaces.length > 0, intent.id);
    for (const espacio of intent.spaces) {
      assert.ok(validos.includes(espacio), `${intent.id} -> ${espacio}`);
    }
  }
});
