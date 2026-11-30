/**
 * CooperaLote - Pruebas de los invariantes del sistema.
 *
 * Cada caso corresponde a una regla que aparece en la documentacion y que el
 * prototipo legacy no cumplia. Si alguno de estos casos falla, el sistema esta
 * permitindo algo que la especificacion prohibe.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { registrarCosecha } from '../src/domain/operations/produccion.js';
import { prepararEntrega, confirmarRecepcion } from '../src/domain/operations/entrega.js';
import { crearPedido, despacharPedido, registrarCobro } from '../src/domain/operations/comercial.js';
import { registrarProductor, vincularAccesoProductor } from '../src/domain/operations/padron.js';
import { ajustarInventario } from '../src/domain/operations/inventario.js';
import { assertInvariants, computeBalance } from '../src/domain/balance.js';
import { repositorioDePrueba, afirmarCercano, afirmarIgual } from './helpers/pruebas.js';

function sembrarEntregaDe100(repo) {
  registrarCosecha(repo, { kg: 100, fechaIso: '2026-11-05', apiario: 'Othón P. Blanco' });
  prepararEntrega(repo, { kg: 100, fechaIso: '2026-11-05' });
  return repo.load();
}

test('una diferencia de peso no se convierte en merma ni vuelve al saldo disponible', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);

  const sinMotivo = confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 98, humedad: 18.5 });
  assert.equal(sinMotivo.ok, false, 'Sin motivo, la recepcion debe rechazarse');
  assert.equal(sinMotivo.error.codigo, 'diferencia_sin_motivo');

  let estado = repo.load();
  afirmarCercano(estado.productor.enRevisionKg, 100, 'La entrega sigue en revision');
  afirmarCercano(estado.organizacion.bodegaKg, 0, 'No entra nada a bodega sin confirmar');

  const conMotivo = confirmarRecepcion(repo, {
    entregaId: 'ENT-0001',
    kgBascula: 98,
    motivoDiferencia: 'Tara distinta en un tambor',
    humedad: 18.5
  });
  assert.ok(conMotivo.ok, conMotivo.error?.mensaje);
  assert.equal(conMotivo.valor.estado, 'Con diferencia');

  estado = repo.load();
  afirmarCercano(estado.organizacion.perdidasKg, 0, 'La diferencia NO se registra como merma');
  afirmarCercano(estado.organizacion.bodegaKg, 98, 'Solo entra lo efectivamente recibido');
  afirmarCercano(estado.productor.enAclaracionKg, 2, 'La diferencia queda por aclarar');
  afirmarCercano(estado.productor.disponibleKg, 0, 'La diferencia no vuelve al saldo disponible');
  afirmarCercano(estado.productor.enRevisionKg, 0, 'La entrega deja de estar en revision');
});

test('el mismo volumen no puede estar disponible en dos espacios a la vez', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });

  const estado = repo.load();
  const balance = computeBalance(estado);

  afirmarCercano(balance.productor.disponible, 0, 'El espacio propio queda en cero tras la recepcion');
  afirmarCercano(balance.organizacion.fisico, 100, 'La organizacion reconoce lo recibido');
  assert.ok(
    balance.productor.disponible + balance.productor.enRevision <= balance.productor.cosechado + 0.01,
    'El saldo propio no puede superar lo cosechado'
  );

  const revision = assertInvariants(estado);
  assert.ok(revision.ok, JSON.stringify(revision.violaciones));
});

test('mientras la entrega esta en revision el volumen no puede venderse como libre', () => {
  const repo = repositorioDePrueba();
  const estado = sembrarEntregaDe100(repo);

  afirmarCercano(estado.productor.disponibleKg, 0, 'Lo comprometido sale del disponible propio');
  afirmarCercano(estado.productor.enRevisionKg, 100, 'Lo comprometido queda en revision');

  const revision = assertInvariants(estado);
  assert.ok(revision.ok, JSON.stringify(revision.violaciones));
});

test('no se puede despachar mas de lo que existe en bodega', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });

  const exceso = crearPedido(repo, {
    cliente: 'Comprador',
    unidades: 300,
    factorPresentacionKg: 0.5,
    precioUnitario: 90
  });
  assert.equal(exceso.ok, false, 'El pedido debe rechazarse por existencia insuficiente');
  assert.equal(exceso.error.codigo, 'existencia_insuficiente');

  const estado = repo.load();
  afirmarCercano(estado.organizacion.comprometidoKg, 0, 'Un pedido rechazado no compromete volumen');
});

test('despachar reduce el lote y la bodega a la vez', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });
  crearPedido(repo, {
    cliente: 'Comprador',
    unidades: 40,
    factorPresentacionKg: 0.5,
    precioUnitario: 90
  });
  despacharPedido(repo, { pedidoId: 'PED-0001' });

  const estado = repo.load();
  afirmarCercano(estado.organizacion.bodegaKg, 80, 'Bodega tras el despacho');
  afirmarCercano(estado.organizacion.lotesList[0].existenciaKg, 80, 'El lote sigue a la bodega');
  afirmarCercano(estado.organizacion.lotesList[0].entradaKg - estado.organizacion.lotesList[0].salidaKg, 80, 'El lote cuadra');

  const revision = assertInvariants(estado);
  assert.ok(revision.ok, JSON.stringify(revision.violaciones));
});

test('registrar un cobro no modifica el inventario', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });
  crearPedido(repo, {
    cliente: 'Comprador',
    unidades: 40,
    factorPresentacionKg: 0.5,
    precioUnitario: 90
  });

  const antes = repo.load();
  registrarCobro(repo, { pedidoId: 'PED-0001', importe: 1800 });
  const despues = repo.load();

  afirmarCercano(despues.organizacion.bodegaKg, antes.organizacion.bodegaKg, 'La bodega no cambia por un cobro');
  afirmarCercano(
    despues.organizacion.comprometidoKg,
    antes.organizacion.comprometidoKg,
    'El compromiso no cambia por un cobro'
  );
  afirmarCercano(despues.organizacion.salidasKg, antes.organizacion.salidasKg, 'Las salidas no cambian por un cobro');
});

test('un cobro mayor al saldo por cobrar se rechaza', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });
  crearPedido(repo, {
    cliente: 'Comprador',
    unidades: 40,
    factorPresentacionKg: 0.5,
    precioUnitario: 90
  });

  const exceso = registrarCobro(repo, { pedidoId: 'PED-0001', importe: 4000 });
  assert.equal(exceso.ok, false);
  assert.equal(exceso.error.codigo, 'importe_excede_saldo');
});

test('alta en padron no equivale a conceder acceso al sistema', () => {
  const repo = repositorioDePrueba();

  const alta = registrarProductor(repo, { nombre: 'Productor 03', ubicacion: 'Bacalar' });
  assert.ok(alta.ok, alta.error?.mensaje);
  afirmarIgual(alta.valor.accesoVinculado, false, 'El alta no concede acceso');

  let estado = repo.load();
  const enPadron = estado.organizacion.productoresList.find((p) => p.id === alta.valor.id);
  afirmarIgual(enPadron.estado, 'Registrado en padrón', 'Estado tras el alta');
  afirmarIgual(enPadron.accesoVinculado, false, 'Acceso tras el alta');

  const vinculo = vincularAccesoProductor(repo, { id: alta.valor.id, email: 'productor03@ejemplo.mx' });
  assert.ok(vinculo.ok, vinculo.error?.mensaje);

  estado = repo.load();
  const vinculado = estado.organizacion.productoresList.find((p) => p.id === alta.valor.id);
  afirmarIgual(vinculado.accesoVinculado, true, 'Acceso tras vincular');
  afirmarIgual(vinculado.estado, 'Cuenta vinculada', 'Estado tras vincular');
});

test('un ajuste de inventario exige motivo y queda como perdida documentada', () => {
  const repo = repositorioDePrueba();
  sembrarEntregaDe100(repo);
  confirmarRecepcion(repo, { entregaId: 'ENT-0001', kgBascula: 100, humedad: 18.5 });

  const sinMotivo = ajustarInventario(repo, { kg: 1.5, motivo: '' });
  assert.equal(sinMotivo.ok, false);
  assert.equal(sinMotivo.error.codigo, 'motivo_requerido');

  const ajuste = ajustarInventario(repo, { kg: 1.5, motivo: 'Merma por decantación' });
  assert.ok(ajuste.ok, ajuste.error?.mensaje);

  const estado = repo.load();
  afirmarCercano(estado.organizacion.bodegaKg, 98.5, 'Bodega tras el ajuste');
  afirmarCercano(estado.organizacion.perdidasKg, 1.5, 'Perdidas documentadas');
  afirmarCercano(estado.organizacion.entradasKg, 100, 'Las entradas no cambian por un ajuste');

  const revision = assertInvariants(estado);
  assert.ok(revision.ok, JSON.stringify(revision.violaciones));
});
