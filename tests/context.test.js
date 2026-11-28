import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildContext, computeJourney } from '../src/assistant/context.js';
import { resolve, opening } from '../src/assistant/resolve.js';

const SNAPSHOT_PRODUCTOR = {
  rol: 'productor',
  pantalla: 'P01',
  sesion: { nombre: 'Productor 01' },
  productor: {
    nombre: 'Productor 01',
    disponibleKg: 100,
    enRevisionKg: 0,
    recibidaKg: 100,
    enAclaracionKg: 0,
    cosechas: [{ id: 'PROD-0001', kg: 100 }],
    entregas: [{ id: 'ENT-0001', kgDeclarados: 100, kgBascula: 100, estado: 'Recibida' }]
  },
  organizacion: {
    nombre: 'Cooperativa',
    bodegaKg: 80,
    comprometidoKg: 0,
    lotesList: [{ id: 'LOT-0001' }],
    pedidosList: [],
    clientesList: [],
    productoresList: [],
    evidenciasList: [],
    offlineQueue: [],
    recepcionesPendientes: []
  }
};

test('el contexto resume saldos y conteos', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  assert.equal(contexto.espacio, 'productor');
  assert.equal(contexto.saldos.propio, 100);
  assert.equal(contexto.saldos.bodega, 80);
  assert.equal(contexto.saldos.disponible, 80);
  assert.equal(contexto.conteos.cosechas, 1);
  assert.equal(contexto.conteos.lotes, 1);
});

test('el contexto no muta la fotografía que recibe', () => {
  const copia = JSON.parse(JSON.stringify(SNAPSHOT_PRODUCTOR));
  buildContext(SNAPSHOT_PRODUCTOR);
  assert.deepEqual(SNAPSHOT_PRODUCTOR, copia);
});

test('el recorrido del productor avanza con su avance real', () => {
  const sinCosecha = buildContext({
    rol: 'productor',
    productor: { cosechas: [], entregas: [] },
    organizacion: {}
  });
  assert.equal(sinCosecha.journey.paso, 'sin_cosecha');
  assert.equal(sinCosecha.journey.siguiente.screen, 'P02');

  const conCosecha = buildContext({
    rol: 'productor',
    productor: { cosechas: [{ id: 'PROD-0001' }], entregas: [] },
    organizacion: {}
  });
  assert.equal(conCosecha.journey.paso, 'sin_entrega');
  assert.equal(conCosecha.journey.siguiente.screen, 'P03');

  const alDia = buildContext(SNAPSHOT_PRODUCTOR);
  assert.equal(alDia.journey.paso, 'al_dia');
});

test('el recorrido de la organización empieza por el padrón', () => {
  const vacio = buildContext({ rol: 'organizacion', organizacion: {} });
  assert.equal(vacio.journey.paso, 'sin_productores');
  assert.equal(vacio.journey.siguiente.screen, 'O02');
});

test('el recorrido del comercial señala el cobro pendiente', () => {
  const contexto = buildContext({
    rol: 'comercial',
    organizacion: {
      clientesList: [{ id: 'CLI-0001' }],
      pedidosList: [{ id: 'PED-0001', totalMxn: 3600, cobradoMxn: 1800 }]
    }
  });
  assert.equal(contexto.journey.paso, 'cobros_pendientes');
  assert.equal(contexto.saldos.saldoPorCobrar, 1800);
});

test('las diferencias de peso se reportan como pendientes', () => {
  const contexto = buildContext({
    rol: 'productor',
    productor: {
      cosechas: [{ id: 'PROD-0001' }],
      entregas: [{ id: 'ENT-0002', kgDeclarados: 100, kgBascula: 98, estado: 'Con diferencia' }]
    },
    organizacion: {}
  });
  assert.equal(contexto.pendientes.length, 1);
  assert.equal(contexto.pendientes[0].tipo, 'Diferencia por revisar');
  assert.equal(contexto.journey.paso, 'diferencia_por_revisar');
});

test('la cola local aparece como pendiente', () => {
  const contexto = buildContext({
    rol: 'productor',
    productor: { cosechas: [], entregas: [] },
    organizacion: {
      offlineQueue: [{ id: 'TMP-001', tipo: 'Cosecha', detalle: '50 kg', estado: 'Por enviar' }]
    }
  });
  assert.equal(contexto.pendientes.length, 1);
  assert.equal(contexto.pendientes[0].origen, 'cola');
});

test('la apertura propone el siguiente paso real', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  const mensaje = opening(contexto);
  assert.ok(mensaje.texto.length > 0);
  assert.ok(mensaje.chips.length > 0);
  assert.equal(mensaje.accion.screen, 'P01');
});

test('resolve responde con datos del contexto', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  const respuesta = resolve('¿cuánto tengo?', contexto);
  assert.equal(respuesta.intent, 'saldo_propio');
  assert.ok(respuesta.texto.includes('100.00 kg'));
  assert.equal(respuesta.accion.screen, 'P01');
});

test('resolve ofrece una guía con pasos para una tarea', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  const respuesta = resolve('¿cómo registro mi cosecha?', contexto);
  assert.equal(respuesta.intent, 'tarea_cosecha');
  assert.ok(respuesta.pasos.length > 0);
  assert.equal(respuesta.accion.screen, 'P02');
});

test('resolve no ofrece acciones de otro espacio', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  const respuesta = resolve('¿cómo registro un cobro?', contexto);
  assert.notEqual(respuesta.intent, 'tarea_cobro');
});

test('resolve termina con un texto que cumple la lista negra', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  const preguntas = [
    'hola',
    'qué puedes hacer',
    'cuánto tengo',
    'qué es un lote',
    'qué significa provisional',
    'no hay señal',
    'tengo un conflicto',
    'quiero hablar con una persona',
    'zzzz qqqq'
  ];
  for (const pregunta of preguntas) {
    const respuesta = resolve(pregunta, contexto);
    assert.equal(respuesta.violations.length, 0, pregunta);
  }
});

test('computeJourney tolera una fotografía vacía', () => {
  const recorrido = computeJourney({});
  assert.ok(recorrido.paso);
  assert.ok(recorrido.siguiente.screen);
});

test('el asistente no ofrece una pantalla sin permiso', () => {
  const contexto = buildContext({
    ...SNAPSHOT_PRODUCTOR,
    pantallasPermitidas: ['P01', 'P03']
  });
  const respuesta = resolve('¿cómo registro mi cosecha?', contexto);
  assert.equal(respuesta.accion, null);
  assert.equal(respuesta.tono, 'alerta');
  assert.ok(respuesta.texto.includes('permiso'));
});

test('el asistente sí ofrece la pantalla cuando hay permiso', () => {
  const contexto = buildContext({
    ...SNAPSHOT_PRODUCTOR,
    pantallasPermitidas: ['P01', 'P02', 'P03']
  });
  const respuesta = resolve('¿cómo registro mi cosecha?', contexto);
  assert.equal(respuesta.accion.screen, 'P02');
});

test('sin lista de pantallas permitidas no se restringe nada', () => {
  const contexto = buildContext(SNAPSHOT_PRODUCTOR);
  const respuesta = resolve('¿cómo registro mi cosecha?', contexto);
  assert.equal(respuesta.accion.screen, 'P02');
});
