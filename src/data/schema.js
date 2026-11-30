/**
 * CooperaLote - Esquema del estado persistido.
 *
 * El estado es la unica fuente de verdad de la aplicacion. Antes de que las
 * pantallas lo lean, el repositorio lo normaliza: completa listas faltantes, fija
 * contadores, traduce denominaciones de estado a la forma canonica y agrega la
 * fecha ISO que permite ordenar y filtrar por periodo.
 *
 * Version 8. La version 7 es la que dejo el prototipo; la migracion esta en
 * data/migrations.js.
 */

import { ESTADO_ENTREGA, ESTADO_LOTE, ESTADO_COBRO, ESTADO_ENTREGA_PEDIDO, normalizarEstado } from '../core/states.js';
import { FECHA_BASE_ISO, normalizarIso } from '../core/dates.js';
import { roundKg } from '../core/units.js';

export const SCHEMA_VERSION = 8;

export const CONTADORES_INICIALES = {
  produccion: 1,
  entrega: 1,
  lote: 1,
  pedido: 1,
  salida: 1
};

function comoLista(valor) {
  return Array.isArray(valor) ? valor : [];
}

function comoNumero(valor, respaldo = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : respaldo;
}

function completarContadores(contadores) {
  const base = { ...CONTADORES_INICIALES, ...(contadores || {}) };
  for (const clave of Object.keys(CONTADORES_INICIALES)) {
    base[clave] = Math.max(1, Math.floor(comoNumero(base[clave], 1)));
  }
  return base;
}

/**
 * Devuelve una copia normalizada del estado. Nunca muta la entrada.
 */
export function normalizeState(raw) {
  const base = raw && typeof raw === 'object' ? raw : {};

  const productor = {
    ...(base.productor || {}),
    id: base.productor?.id || 'PR-001',
    nombre: base.productor?.nombre || 'Productor 01',
    email: base.productor?.email || 'productor@ejemplo.mx',
    procedencia: base.productor?.procedencia || 'Othón P. Blanco',
    espacioNombre: base.productor?.espacioNombre || 'Mi producción · Productor 01',
    modalidad: base.productor?.modalidad || 'integrante',
    disponibleKg: roundKg(base.productor?.disponibleKg),
    enRevisionKg: roundKg(base.productor?.enRevisionKg),
    enAclaracionKg: roundKg(base.productor?.enAclaracionKg),
    recibidaKg: roundKg(base.productor?.recibidaKg),
    cosechas: comoLista(base.productor?.cosechas),
    entregas: comoLista(base.productor?.entregas)
  };

  const organizacion = {
    ...(base.organizacion || {}),
    nombre: base.organizacion?.nombre || 'Cooperativa Apícola del Mayab',
    acopioUbicacion: base.organizacion?.acopioUbicacion || 'Othón P. Blanco, Quintana Roo',
    codigoInvitacion: base.organizacion?.codigoInvitacion || 'INV-MAYAB-2026',
    entradasKg: roundKg(base.organizacion?.entradasKg),
    salidasKg: roundKg(base.organizacion?.salidasKg),
    perdidasKg: roundKg(base.organizacion?.perdidasKg),
    bodegaKg: roundKg(base.organizacion?.bodegaKg),
    comprometidoKg: roundKg(base.organizacion?.comprometidoKg),
    lotesFormados: comoNumero(base.organizacion?.lotesFormados, 0),
    productoresVinculados: comoNumero(base.organizacion?.productoresVinculados, 0),
    lotePublicoActivo: base.organizacion?.lotePublicoActivo !== false,
    auditSeq: comoNumero(base.organizacion?.auditSeq, 0),
    productoresList: comoLista(base.organizacion?.productoresList),
    lotesList: comoLista(base.organizacion?.lotesList),
    clientesList: comoLista(base.organizacion?.clientesList),
    pedidosList: comoLista(base.organizacion?.pedidosList),
    equipoList: comoLista(base.organizacion?.equipoList),
    evidenciasList: comoLista(base.organizacion?.evidenciasList),
    offlineQueue: comoLista(base.organizacion?.offlineQueue),
    recepcionesPendientes: comoLista(base.organizacion?.recepcionesPendientes),
    recepcionesHistorial: comoLista(base.organizacion?.recepcionesHistorial),
    salidasHistorial: comoLista(base.organizacion?.salidasHistorial),
    historialEventos: comoLista(base.organizacion?.historialEventos)
  };

  for (const cosecha of productor.cosechas) {
    cosecha.fechaIso = normalizarIso(cosecha.fechaIso || cosecha.fecha);
    cosecha.estado = normalizarEstado(cosecha.estado) || 'Disponible';
    cosecha.kg = roundKg(cosecha.kg);
    cosecha.disponibleKg = roundKg(cosecha.disponibleKg);
  }

  for (const entrega of productor.entregas) {
    entrega.fechaIso = normalizarIso(entrega.fechaIso || entrega.fecha);
    entrega.estado = normalizarEstado(entrega.estado) || ESTADO_ENTREGA.BORRADOR;
    entrega.kgDeclarados = roundKg(entrega.kgDeclarados);
  }

  for (const lote of organizacion.lotesList) {
    lote.fechaIso = normalizarIso(lote.fechaIso || lote.fecha);
    lote.entradaKg = roundKg(lote.entradaKg);
    lote.salidaKg = roundKg(lote.salidaKg);
    lote.perdidasKg = roundKg(lote.perdidasKg);
    lote.existenciaKg = roundKg(lote.existenciaKg);
    lote.condicion = normalizarEstado(lote.condicion) || ESTADO_LOTE.DISPONIBLE;
    lote.aportaciones = comoLista(lote.aportaciones);
  }

  for (const pedido of organizacion.pedidosList) {
    pedido.fechaEntregaIso = normalizarIso(pedido.fechaEntregaIso || pedido.fechaEntrega);
    pedido.estadoPedido = normalizarEstado(pedido.estadoPedido) || 'Confirmado';
    pedido.estadoEntrega = normalizarEstado(pedido.estadoEntrega) || ESTADO_ENTREGA_PEDIDO.SIN_PREPARAR;
    pedido.estadoCobro = normalizarEstado(pedido.estadoCobro) || ESTADO_COBRO.SIN_COBRO;
    pedido.kgTotales = roundKg(pedido.kgTotales);
    pedido.totalMxn = roundKg(pedido.totalMxn);
    pedido.cobradoMxn = roundKg(pedido.cobradoMxn);
  }

  for (const recepcion of organizacion.recepcionesPendientes) {
    recepcion.fechaIso = normalizarIso(recepcion.fechaIso || recepcion.fecha);
    recepcion.kgDeclarados = roundKg(recepcion.kgDeclarados);
  }

  for (const recepcion of organizacion.recepcionesHistorial) {
    recepcion.fechaIso = normalizarIso(recepcion.fechaIso || recepcion.fecha);
    recepcion.kgDeclarados = roundKg(recepcion.kgDeclarados);
    if (recepcion.kgBascula !== null && recepcion.kgBascula !== undefined) {
      recepcion.kgBascula = roundKg(recepcion.kgBascula);
    }
    recepcion.estado = normalizarEstado(recepcion.estado) || ESTADO_ENTREGA.RECIBIDA;
  }

  return {
    version: SCHEMA_VERSION,
    counters: completarContadores(base.counters),
    sesion: {
      activa: Boolean(base.sesion?.activa),
      email: base.sesion?.email || 'productor@ejemplo.mx',
      nombre: base.sesion?.nombre || 'Productor 01',
      orientacionInicial: base.sesion?.orientacionInicial || 'produccion',
      tieneEspacioPropio: base.sesion?.tieneEspacioPropio !== false,
      tieneOrganizacionVinculada: base.sesion?.tieneOrganizacionVinculada !== false,
      tieneEspacioComercial: base.sesion?.tieneEspacioComercial !== false
    },
    espaciosAdicionales: comoLista(base.espaciosAdicionales),
    productor,
    organizacion
  };
}

/**
 * Verifica que el estado tenga la forma minima para operar. Devuelve una lista de
 * problemas; vacia significa que el estado es utilizable.
 */
export function assertShape(state) {
  const problemas = [];
  if (!state || typeof state !== 'object') {
    problemas.push('El estado persistido no es un objeto.');
    return problemas;
  }
  if (!state.productor) problemas.push('Falta el bloque del productor.');
  if (!state.organizacion) problemas.push('Falta el bloque de la organización.');
  if (!state.counters) problemas.push('Faltan los contadores de folios.');
  if (!state.sesion) problemas.push('Falta la sesion.');
  if (state.organizacion && !Array.isArray(state.organizacion.lotesList)) {
    problemas.push('La lista de lotes no es un arreglo.');
  }
  return problemas;
}

export { FECHA_BASE_ISO };
