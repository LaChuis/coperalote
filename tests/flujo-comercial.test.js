/**
 * CooperaLote - Prueba del recorrido completo 100 -> 20 -> 80.
 *
 * Reproduce el guion de docs/guia-mini-prueba.md y el recorrido 2 de
 * sistema.md Â§7, y comprueba que los folios, las cifras y la bitacora quedan
 * como la especificacion los describe.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { registrarCosecha } from '../src/domain/operations/produccion.js';
import { prepararEntrega, confirmarRecepcion } from '../src/domain/operations/entrega.js';
import { crearPedido, despacharPedido, registrarCobro } from '../src/domain/operations/comercial.js';
import { assertInvariants } from '../src/domain/balance.js';
import { repositorioDePrueba, afirmarIgual, afirmarCercano, escenarioCasoBase } from './helpers/pruebas.js';

test('recorrido completo: 100.00 kg producidos, 20.00 kg despachados, 80.00 kg finales', () => {
  const repo = repositorioDePrueba();

  const cosecha = registrarCosecha(repo, {
    kg: 100,
    fechaIso: '2026-11-05',
    tipo: 'Miel de abeja',
    apiario: 'Othón P. Blanco'
  });
  assert.ok(cosecha.ok, cosecha.error?.mensaje);
  afirmarIgual(cosecha.valor.folio, 'PROD-0001', 'Folio de la produccion');

  let estado = repo.load();
  afirmarCercano(estado.productor.disponibleKg, 100, 'Disponible propio tras la cosecha');

  const entrega = prepararEntrega(repo, {
    kg: 100,
    fechaIso: '2026-11-05',
    destino: 'Cooperativa ApÃ­cola del Mayab',
    procedencia: 'Othón P. Blanco'
  });
  assert.ok(entrega.ok, entrega.error?.mensaje);
  afirmarIgual(entrega.valor.folio, 'ENT-0001', 'Folio de la entrega');

  estado = repo.load();
  afirmarCercano(estado.productor.disponibleKg, 0, 'Disponible propio tras remitir');
  afirmarCercano(estado.productor.enRevisionKg, 100, 'Kilos comprometidos para entrega');

  const recepcion = confirmarRecepcion(repo, {
    entregaId: 'ENT-0001',
    kgBascula: 100,
    motivoDiferencia: '',
    humedad: 18.5
  });
  assert.ok(recepcion.ok, recepcion.error?.mensaje);
  afirmarIgual(recepcion.valor.estado, 'Recibida', 'Estado de la recepcion');
  afirmarIgual(recepcion.valor.loteId, 'LOT-0001', 'Lote formado');

  estado = repo.load();
  afirmarCercano(estado.organizacion.entradasKg, 100, 'Entradas de la organizacion');
  afirmarCercano(estado.organizacion.bodegaKg, 100, 'Existencia fisica en bodega');
  afirmarCercano(estado.productor.disponibleKg, 0, 'El espacio propio queda en 0.00 kg');

  const pedido = crearPedido(repo, {
    cliente: 'Comercializadora Regional del Sur',
    fechaEntregaIso: '2026-11-05',
    unidades: 40,
    factorPresentacionKg: 0.5,
    presentacion: '500 g',
    precioUnitario: 90,
    concepto: 'Miel de abeja'
  });
  assert.ok(pedido.ok, pedido.error?.mensaje);
  afirmarIgual(pedido.valor.folio, 'PED-0001', 'Folio del pedido');
  afirmarCercano(pedido.valor.kgTotales, 20, 'Equivalencia 40 unidades de 500 g');
  afirmarCercano(pedido.valor.totalMxn, 3600, 'Importe total del pedido');

  estado = repo.load();
  afirmarCercano(estado.organizacion.comprometidoKg, 20, 'Volumen comprometido');

  const despacho = despacharPedido(repo, { pedidoId: 'PED-0001' });
  assert.ok(despacho.ok, despacho.error?.mensaje);
  afirmarIgual(despacho.valor.folio, 'SAL-0001', 'Folio de la salida');

  estado = repo.load();
  afirmarCercano(estado.organizacion.bodegaKg, 80, 'Existencia fisica tras el despacho');
  afirmarCercano(estado.organizacion.comprometidoKg, 0, 'Compromiso liberado tras el despacho');
  afirmarCercano(estado.organizacion.lotesList[0].existenciaKg, 80, 'Existencia del lote');

  const cobro = registrarCobro(repo, { pedidoId: 'PED-0001', importe: 1800 });
  assert.ok(cobro.ok, cobro.error?.mensaje);
  afirmarCercano(cobro.valor.cobradoMxn, 1800, 'Cobro acumulado');
  afirmarCercano(cobro.valor.saldo, 1800, 'Saldo por registrar');
  afirmarIgual(cobro.valor.estadoCobro, 'Parcial', 'Estado del cobro');

  estado = repo.load();
  afirmarCercano(estado.organizacion.bodegaKg, 80, 'El cobro no modifica el inventario');

  const revision = assertInvariants(estado);
  assert.ok(revision.ok, `Invariantes rotos: ${JSON.stringify(revision.violaciones, null, 2)}`);
});

test('la bitacora registra toda la actividad, incluida la comercial', () => {
  const repo = repositorioDePrueba();

  registrarCosecha(repo, { kg: 100, fechaIso: '2026-11-05', apiario: 'Othón P. Blanco' });
  prepararEntrega(repo, { kg: 100, fechaIso: '2026-11-05' });
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });
  crearPedido(repo, {
    cliente: 'Comercializadora Regional del Sur',
    unidades: 40,
    factorPresentacionKg: 0.5,
    precioUnitario: 90
  });
  despacharPedido(repo, { pedidoId: 'PED-0001' });
  registrarCobro(repo, { pedidoId: 'PED-0001', importe: 1800 });

  const estado = repo.load();
  const acciones = estado.organizacion.historialEventos.map((evento) => evento.accion);

  for (const esperada of [
    'Produccion registrada',
    'Entrega remitida',
    'Recepcion confirmada',
    'Pedido confirmado',
    'Salida vinculada a pedido',
    'Cobro registrado'
  ]) {
    assert.ok(acciones.includes(esperada), `Falta el evento "${esperada}" en ${acciones.join(', ')}`);
  }

  const secuencias = estado.organizacion.historialEventos.map((evento) => evento.secuencia);
  assert.equal(new Set(secuencias).size, secuencias.length, 'Los eventos deben tener consecutivo unico');
});

test('el escenario base mantiene las cifras de sistema.md Â§7', () => {
  const repo = repositorioDePrueba(escenarioCasoBase);
  const estado = repo.load();

  afirmarCercano(estado.organizacion.entradasKg, 100, 'Entradas de la organizacion');
  afirmarCercano(estado.organizacion.salidasKg, 20, 'Salidas de la organizacion');
  afirmarCercano(estado.organizacion.bodegaKg, 80, 'Existencia final en bodega');
  afirmarCercano(estado.organizacion.comprometidoKg, 0, 'Volumen comprometido');

  afirmarCercano(estado.productor.disponibleKg, 0, 'El espacio propio queda en 0.00 kg tras la recepcion');
  afirmarCercano(estado.productor.recibidaKg, 100, 'Kilos recibidos por el productor');

  afirmarIgual(estado.organizacion.lotesList[0].id, 'LOT-0001', 'Lote del caso base');
  afirmarCercano(estado.organizacion.lotesList[0].existenciaKg, 80, 'Existencia del lote');
  afirmarIgual(estado.organizacion.pedidosList[0].id, 'PED-0001', 'Pedido del caso base');

  const revision = assertInvariants(estado);
  assert.ok(revision.ok, `Invariantes rotos: ${JSON.stringify(revision.violaciones, null, 2)}`);
});
