import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findViolations, hasForbiddenClaim, sanitize } from '../src/assistant/blacklist.js';

test('detecta afirmaciones de certificación', () => {
  assert.ok(hasForbiddenClaim('Este lote está certificado por el laboratorio.'));
  assert.ok(hasForbiddenClaim('Es miel 100% pura de monte.'));
  assert.ok(hasForbiddenClaim('Tiene grado de exportación.'));
  assert.ok(hasForbiddenClaim('El lote tiene trazabilidad total.'));
});

test('detecta referencias técnicas que el sistema no maneja', () => {
  assert.ok(hasForbiddenClaim('Se pesó en la plataforma Torrey 500 kg.'));
  assert.ok(hasForbiddenClaim('Cumple la norma EU.'));
  assert.ok(hasForbiddenClaim('El dictamen de pureza C4 está listo.'));
});

test('detecta afirmaciones de pago ya ejecutadas', () => {
  assert.ok(hasForbiddenClaim('Ya cobré el pedido PED-0001.'));
  assert.ok(hasForbiddenClaim('Ya transferí el dinero al proveedor.'));
  assert.ok(hasForbiddenClaim('Ya lo resolví solo.'));
});

test('detecta una promesa falsa de sincronización', () => {
  assert.ok(hasForbiddenClaim('Registro sincronizado con el servidor.'));
});

test('detecta contactos que no están en el equipo configurado', () => {
  const violaciones = findViolations('Escribe a soporte.contacto@otro-sitio.mx');
  assert.equal(violaciones.length, 1);
  assert.equal(violaciones[0].id, 'contacto_inventado');
});

test('permite los contactos que sí existen en el equipo', () => {
  assert.equal(hasForbiddenClaim('operacion@cooperalote.mx'), false);
});

test('no marca una negación como infracción', () => {
  assert.equal(hasForbiddenClaim('Revisado no significa certificación.'), false);
  assert.equal(hasForbiddenClaim('El sistema no certifica miel.'), false);
  assert.equal(
    hasForbiddenClaim(
      'Los archivos son privados. Revisado no significa que el producto quede certificado.'
    ),
    false
  );
  assert.equal(hasForbiddenClaim('No se promete sincronización con el servidor.'), false);
});

test('sanitize sustituye la afirmación por una formulación neutra', () => {
  const resultado = sanitize('Este lote está certificado por el laboratorio.');
  assert.equal(resultado.violations.length > 0, true);
  assert.equal(hasForbiddenClaim(resultado.text), false);
});

test('sanitize deja intacto un texto correcto', () => {
  const texto = 'Tienes 80.00 kg disponibles en bodega.';
  const resultado = sanitize(texto);
  assert.equal(resultado.text, texto);
  assert.equal(resultado.violations.length, 0);
});

test('sanitize no destruye las negaciones legítimas', () => {
  const texto = 'Revisado no significa certificación.';
  const resultado = sanitize(texto);
  assert.equal(resultado.text, texto);
});
