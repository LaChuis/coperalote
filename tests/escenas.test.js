import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  CUERPO,
  ROSTRO,
  POSES_POR_ENCUADRE,
  POSE_POR_TONO,
  TONO_POR_DEFECTO,
  poseDe,
  encuadreDe,
  esPoseConocida,
  escenasDeGuia,
  escenasDeRespuesta
} from '../src/assistant/escenas.js';
import { BIENVENIDA, GUIDES } from '../src/assistant/corpus.js';

test('el catálogo de poses separa cuerpo completo y primer plano', () => {
  assert.ok(POSES_POR_ENCUADRE[CUERPO].length > 0);
  assert.ok(POSES_POR_ENCUADRE[ROSTRO].length > 0);

  for (const pose of POSES_POR_ENCUADRE[CUERPO]) {
    assert.equal(esPoseConocida(pose), true, pose);
    assert.equal(encuadreDe(pose), CUERPO, pose);
  }
  for (const pose of POSES_POR_ENCUADRE[ROSTRO]) {
    assert.equal(esPoseConocida(pose), true, pose);
    assert.equal(encuadreDe(pose), ROSTRO, pose);
  }
});

test('cada tono tiene asignada una pose conocida', () => {
  for (const [tono, pose] of Object.entries(POSE_POR_TONO)) {
    assert.equal(esPoseConocida(pose), true, `${tono} -> ${pose}`);
    assert.equal(poseDe(tono), pose);
    assert.equal(poseDe({ tono }), pose);
  }
});

test('poseDe respeta una pose explícita y cae en el tono por defecto si no se reconoce', () => {
  assert.equal(poseDe({ pose: 'thumbsup', tono: 'saludo' }), 'thumbsup');
  assert.equal(poseDe('inexistente'), POSE_POR_TONO[TONO_POR_DEFECTO]);
  assert.equal(poseDe(null), POSE_POR_TONO[TONO_POR_DEFECTO]);
});

test('la bienvenida tiene 6 escenas con poses distintas y alterna encuadres', () => {
  assert.equal(BIENVENIDA.length, 6);

  const poses = BIENVENIDA.map((escena) => escena.pose);
  assert.equal(new Set(poses).size, 6, 'Las 6 escenas deben usar poses distintas');

  const encuadres = new Set(poses.map((pose) => encuadreDe(pose)));
  assert.equal(encuadres.has(CUERPO), true);
  assert.equal(encuadres.has(ROSTRO), true);

  for (const escena of BIENVENIDA) {
    assert.equal(esPoseConocida(escena.pose), true, escena.id);
    assert.ok(escena.titulo && escena.titulo.length > 0, escena.id);
    assert.ok(escena.texto && escena.texto.length > 0, escena.id);
  }
});

test('escenasDeGuia convierte una guía en escenas conservando sus pasos y su aviso', () => {
  const guia = GUIDES.cosecha;
  const escenas = escenasDeGuia(guia);

  assert.equal(escenas.length, guia.pasos.length + 1);
  assert.ok(escenas[0].titulo.includes(guia.titulo));
  assert.equal(escenas[0].texto, guia.pasos[0]);
  assert.equal(escenas[0].pose, 'teaching');
  assert.equal(escenas[1].pose, 'pointing');
  assert.equal(escenas[escenas.length - 1].texto, guia.aviso);
  assert.equal(escenas[escenas.length - 1].pose, 'sign');
});

test('escenasDeRespuesta produce una escena para respuestas simples y una secuencia para respuestas con pasos', () => {
  const simple = escenasDeRespuesta({
    tono: 'exito',
    titulo: 'Tu miel disponible',
    texto: 'Tienes 100.00 kg.',
    pasos: [],
    accion: { label: 'Ir a mi resumen', screen: 'P01' }
  });

  assert.equal(simple.length, 1);
  assert.equal(simple[0].pose, 'thumbsup');
  assert.equal(simple[0].encuadre, ROSTRO);
  assert.equal(simple[0].accion.screen, 'P01');

  const conPasos = escenasDeRespuesta({
    tono: 'guia',
    titulo: 'Anotar cosecha',
    texto: 'Sigue estos pasos.',
    pasos: ['Paso 1', 'Paso 2'],
    accion: { label: 'Anotar cosecha', screen: 'P02' }
  });

  assert.equal(conPasos.length, 3);
  assert.equal(conPasos[0].pose, 'teaching');
  assert.equal(conPasos[1].pose, 'pointing');
  assert.equal(conPasos[2].id, 'cierre');
  assert.equal(conPasos[2].accion.screen, 'P02');
});
