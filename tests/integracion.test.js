/**
 * CooperaLote - Prueba de integracion: la aplicacion real, de punta a punta.
 *
 * Carga los scripts del nucleo legado y el puente de dominio tal como lo hace
 * index.html, y despues usa los puntos de entrada publicos de la aplicacion
 * (submitNuevaCosecha, submitNuevaEntrega, aceptarRecepcionBascula,
 * submitNuevoPedidoComercial, confirmarDespachoComercial, registrarCobroComercial)
 * para comprobar que el flujo que ve el usuario deja la bitacora completa.
 *
 * Esta prueba es la que detecta que una pantalla siga mutando el estado por su
 * cuenta: si alguien reintroduce una escritura directa, el conteo de eventos
 * deja de cuadrar y la suite falla.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { prepararEntornoLegacy } from './helpers/legacy.js';
import { afirmarCercano, afirmarIgual } from './helpers/pruebas.js';
import {
  submitNuevoPedidoComercial,
  confirmarDespachoComercial,
  registrarCobroComercial
} from '../src/screens/comercial.js';
import { exportarReporteCsv } from '../src/screens/trazabilidad.js';
import { avisoEstado } from '../src/ui/componentes.js';
import { confirmarRecepcion } from '../src/domain/operations/entrega.js';

prepararEntornoLegacy();
await import('../src/main.js');

const CooperaLote = globalThis.CooperaLote;
assert.ok(CooperaLote, 'El nucleo debe publicarse en window.CooperaLote');

globalThis.FormData = class {
  constructor(formulario) {
    this._datos = formulario.d || {};
  }
  get(clave) {
    return this._datos[clave];
  }
};

const avisos = [];
CooperaLote.showToast = (mensaje) => avisos.push(mensaje);
CooperaLote.openModal = () => {};
CooperaLote.closeModal = () => {};
CooperaLote.renderCurrentScreen = () => {};
CooperaLote.navigateTo = () => {};

test('el puente conecta el dominio con el nucleo legado', () => {
  assert.ok(CooperaLote.domain, 'El puente debe publicar window.CooperaLote.domain');
  assert.ok(CooperaLote.domain.repo, 'El dominio debe exponer el repositorio');
  assert.equal(typeof CooperaLote.domain.registrarCosecha, 'function');
  assert.ok(CooperaLote.ROLE_NAV.productor, 'El registro debe seguir alimentando la navegacion');
});

test('el flujo completo deja la bitacora completa, incluida la actividad comercial', () => {
  const repo = CooperaLote.domain.repo;
  repo.reset(() => CooperaLote.domain.escenarios.demoInicial());

  CooperaLote.submitNuevaCosecha({
    d: {
      kg: '100.00',
      fecha: '05 nov 2026',
      tipo: 'Miel de abeja',
      apiario: 'Othón P. Blanco',
      notas: ''
    }
  });

  CooperaLote.submitNuevaEntrega({
    d: {
      kg: '100.00',
      destino: 'Cooperativa Apícola del Mayab',
      procedencia: 'Othón P. Blanco',
      notas: ''
    }
  });

  let estado = repo.load();
  assert.equal(estado.productor.entregas[0].id, 'ENT-0001', 'El folio de entrega debe ser el canonico');

  CooperaLote.aceptarRecepcionBascula('ENT-0001', '100.00', '', '18.5');

  estado = repo.load();
  assert.equal(estado.organizacion.lotesList[0].id, 'LOT-0001', 'El folio de lote debe ser el canonico');
  afirmarCercano(estado.organizacion.bodegaKg, 100, 'Bodega tras la recepcion');

  globalThis.document.getElementById = (id) => {
    const valores = {
      v04Cliente: 'Comercializadora Regional del Sur',
      v04Fecha: '2026-11-05',
      v04Unidades: '40',
      v04Presentacion: '0.5',
      v04PrecioUnit: '90',
      v06ImporteInput: '1800'
    };
    if (!(id in valores)) return null;
    const elemento = { value: valores[id] };
    if (id === 'v04Presentacion') {
      elemento.options = [{ text: 'Frasco de vidrio 500 g' }];
      elemento.selectedIndex = 0;
    }
    return elemento;
  };

  submitNuevoPedidoComercial();
  estado = repo.load();
  assert.equal(estado.organizacion.pedidosList[0].id, 'PED-0001', 'El folio de pedido debe ser el canonico');
  afirmarCercano(estado.organizacion.comprometidoKg, 20, 'Volumen comprometido');

  confirmarDespachoComercial('PED-0001');
  estado = repo.load();
  assert.equal(estado.organizacion.salidasHistorial[0].id, 'SAL-0001', 'El folio de salida debe ser el canonico');
  afirmarCercano(estado.organizacion.bodegaKg, 80, 'Bodega tras el despacho');
  afirmarCercano(estado.organizacion.lotesList[0].existenciaKg, 80, 'El lote debe seguir a la bodega');

  registrarCobroComercial('PED-0001');
  estado = repo.load();
  afirmarCercano(estado.organizacion.pedidosList[0].cobradoMxn, 1800, 'Cobro acumulado');
  afirmarCercano(estado.organizacion.bodegaKg, 80, 'El cobro no mueve el inventario');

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

  const revision = CooperaLote.domain.assertInvariants(estado);
  assert.ok(revision.ok, `Invariantes rotos: ${JSON.stringify(revision.violaciones, null, 2)}`);
});

test('el registro de pantallas alimenta la navegacion sin perder el legacy', () => {
  const nav = CooperaLote.ROLE_NAV;
  const grupos = CooperaLote.ROLE_SIDEBAR_GROUPS;

  for (const rol of Object.keys(nav)) {
    assert.equal(nav[rol].items.length, CooperaLote.registro.pantallasDeRol(rol).length);
    assert.equal(grupos[rol].length, CooperaLote.registro.gruposDeRol(rol).length);
  }

  afirmarIgual(nav.productor.roleTitle, 'Espacio Productor', 'Titulo del rol productor');
  afirmarIgual(nav.organizacion.defaultScreen, 'O01', 'Pantalla por defecto de la organizacion');
});

test('una diferencia de peso sin motivo no se acepta', () => {
  const repo = CooperaLote.domain.repo;
  repo.reset(() => CooperaLote.domain.escenarios.demoInicial());

  CooperaLote.submitNuevaCosecha({
    d: { kg: '100.00', fecha: '05 nov 2026', tipo: 'Miel de abeja', apiario: 'Othón P. Blanco', notas: '' }
  });
  CooperaLote.submitNuevaEntrega({
    d: { kg: '100.00', destino: 'Cooperativa', procedencia: 'Othón P. Blanco', notas: '' }
  });

  const resultado = confirmarRecepcion(repo, {
    entregaId: 'ENT-0001',
    kgBascula: '98.00',
    motivoDiferencia: '',
    humedad: 18.5
  });
  assert.equal(resultado.ok, false, 'La recepcion con diferencia y sin motivo debe rechazarse');
  assert.equal(resultado.error.codigo, 'diferencia_sin_motivo');

  const estado = repo.load();
  afirmarCercano(estado.productor.enRevisionKg, 100, 'La entrega sigue en revision');
  afirmarCercano(estado.organizacion.bodegaKg, 0, 'No entra nada a bodega');
});

test('exportarReporteCsv genera un CSV real con marca de demostración, balance y operaciones', () => {
  const repo = CooperaLote.domain.repo;
  repo.reset(() => CooperaLote.domain.escenarios.casoBase());

  const csv = exportarReporteCsv();
  assert.ok(csv.includes('EXPORTACION FICTICIA DE DEMOSTRACION - COOPERALOTE'));
  assert.ok(csv.includes('ENT-0001'));
  assert.ok(csv.includes('SAL-0001'));
  assert.ok(csv.includes('PED-0001'));
  assert.ok(csv.includes('80.00'));
});

test('avisoEstado cubre los estados obligatorios de sistema.md §5', () => {
  for (const estado of [
    'cargando',
    'sin-coincidencias',
    'sin-conexion',
    'sin-conexion-sin-copia',
    'error-carga',
    'falta-permiso',
    'sesion-vencida'
  ]) {
    const html = avisoEstado(estado);
    assert.ok(html.length > 0, `Estado §5 vacío: ${estado}`);
  }
});
