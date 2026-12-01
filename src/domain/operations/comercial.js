/**
 * CooperaLote - Operaciones comerciales.
 *
 * Reglas (sistema.md §6 V03 a V06 y §7 recorrido 2):
 *  - El pedido tiene tres estados independientes: pedido, entrega y cobro.
 *  - Confirmar un pedido compromete volumen: existencia fisica 100, comprometido 20,
 *    disponible 80 (linea 309).
 *  - Despachar reduce la existencia fisica y libera el compromiso: fisica 80,
 *    comprometido 0, disponible 80 (linea 310).
 *  - Registrar un cobro NO modifica el inventario y no ordena transferir dinero
 *    (linea 311 y §6 V06).
 *
 * El codigo legacy mutaba estas cifras directamente sin pasar por la bitacora, por
 * lo que la pantalla C03b nunca mostraba la actividad comercial.
 */

import { ok, err } from '../../core/result.js';
import { toKg, kgEsIgual, KG_TOLERANCE } from '../../core/units.js';
import { toMxn, saldoPorCobrar } from '../../core/money.js';
import { normalizarIso, displayDeIso, isoActual } from '../../core/dates.js';
import { siguienteFolio } from '../folio.js';
import { registrarEvento, PERSONA_COMERCIAL } from '../audit.js';

export function crearPedido(repo, datos) {
  const unidades = Math.floor(Number(datos?.unidades) || 0);
  const factorKg = Number(datos?.factorPresentacionKg) || 0;
  const precioUnitario = toMxn(datos?.precioUnitario);

  if (unidades <= 0) {
    return err('cantidad_invalida', 'Ingresa una cantidad de unidades mayor a 0.');
  }
  if (factorKg <= 0) {
    return err('presentacion_invalida', 'Indica la presentacion del producto para calcular los kilos.');
  }
  if (precioUnitario <= 0) {
    return err('precio_invalido', 'Ingresa un precio unitario valido mayor a $0.00 MXN.');
  }

  const kgTotales = Math.round(unidades * factorKg * 100) / 100;
  const totalMxn = toMxn(unidades * precioUnitario);
  const fechaEntregaIso = normalizarIso(datos?.fechaEntregaIso || datos?.fechaEntrega, isoActual());

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const disponible = Math.round(
      ((organizacion.bodegaKg || 0) - (organizacion.comprometidoKg || 0)) * 100
    ) / 100;

    if (kgTotales > disponible + KG_TOLERANCE) {
      return err(
        'existencia_insuficiente',
        `Existencia insuficiente en bodega (${disponible.toFixed(2)} kg disponibles).`
      );
    }

    const folio = siguienteFolio(estado, 'pedido', datos?.folioReservado);
    const cliente = String(datos?.cliente || '').trim();

    organizacion.pedidosList.unshift({
      id: folio,
      cliente,
      fechaEntrega: fechaEntregaIso,
      fechaEntregaIso,
      concepto: String(datos?.concepto || 'Miel de abeja').trim(),
      presentacion: String(datos?.presentacion || '500 g').trim(),
      factorPresentacionKg: factorKg,
      unidades,
      kgTotales,
      precioUnitario,
      totalMxn,
      cobradoMxn: 0.00,
      loteAsignado: null,
      estadoPedido: 'Confirmado',
      estadoEntrega: 'Sin preparar',
      estadoCobro: 'Sin cobro registrado'
    });

    const comprometidoAntes = organizacion.comprometidoKg || 0;
    organizacion.comprometidoKg = Math.round((comprometidoAntes + kgTotales) * 100) / 100;

    registrarEvento(estado, {
      persona: PERSONA_COMERCIAL,
      accion: 'Pedido confirmado',
      objeto: folio,
      motivo: `Contrato de compraventa con ${cliente || 'comprador'}`,
      cambio: `Comprometido: ${comprometidoAntes.toFixed(2)} kg → ${organizacion.comprometidoKg.toFixed(2)} kg · Importe: $${totalMxn.toFixed(2)} MXN`
    });

    return ok({
      folio,
      pedido: organizacion.pedidosList[0],
      kgTotales,
      totalMxn,
      disponible
    });
  });
}

export function despacharPedido(repo, datos) {
  const pedidoId = String(datos?.pedidoId || '').trim();

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const pedido = (organizacion.pedidosList || []).find((p) => p.id === pedidoId);
    if (!pedido) {
      return err('pedido_inexistente', 'No se encontro el pedido a despachar.');
    }
    if (pedido.estadoEntrega === 'Entregado') {
      return err('pedido_despachado', `El pedido ${pedido.id} ya fue despachado de almacen.`);
    }

    const kg = toKg(pedido.kgTotales);
    const lote = seleccionarLoteParaSalida(organizacion, kg, pedido.loteAsignado);
    if (!lote) {
      return err(
        'lote_sin_existencia',
        `No hay un lote con existencia suficiente para despachar ${kg.toFixed(2)} kg.`
      );
    }

    const fisicoAntes = organizacion.bodegaKg;
    const comprometidoAntes = organizacion.comprometidoKg || 0;

    organizacion.bodegaKg = Math.max(0, Math.round((organizacion.bodegaKg - kg) * 100) / 100);
    organizacion.comprometidoKg = Math.max(0, Math.round((organizacion.comprometidoKg - kg) * 100) / 100);
    organizacion.salidasKg = Math.round((organizacion.salidasKg + kg) * 100) / 100;

    lote.existenciaKg = Math.max(0, Math.round((lote.existenciaKg - kg) * 100) / 100);
    lote.salidaKg = Math.round((lote.salidaKg + kg) * 100) / 100;
    pedido.loteAsignado = lote.id;
    pedido.estadoEntrega = 'Entregado';

    const folioSalida = siguienteFolio(estado, 'salida', datos?.folioReservado);
    organizacion.salidasHistorial.unshift({
      id: folioSalida,
      pedidoId: pedido.id,
      loteId: lote.id,
      cliente: pedido.cliente,
      fecha: displayDeIso(isoActual()),
      fechaIso: isoActual(),
      kg,
      detalle: `${pedido.unidades} × ${pedido.presentacion} · Lote ${lote.id}`
    });

    registrarEvento(estado, {
      persona: PERSONA_COMERCIAL,
      accion: 'Salida vinculada a pedido',
      objeto: `${folioSalida} (${lote.id})`,
      motivo: `Confirmacion de entrega comercial ${pedido.id}`,
      cambio: `Existencia fisica: ${fisicoAntes.toFixed(2)} kg → ${organizacion.bodegaKg.toFixed(2)} kg · Comprometido: ${comprometidoAntes.toFixed(2)} kg → ${organizacion.comprometidoKg.toFixed(2)} kg`
    });

    return ok({
      folio: folioSalida,
      pedido,
      lote,
      kg,
      fisico: organizacion.bodegaKg,
      comprometido: organizacion.comprometidoKg
    });
  });
}

export function registrarCobro(repo, datos) {
  const pedidoId = String(datos?.pedidoId || '').trim();
  const importe = toMxn(datos?.importe);

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const pedido = (organizacion.pedidosList || []).find((p) => p.id === pedidoId);
    if (!pedido) {
      return err('pedido_inexistente', 'No se encontro el pedido para registrar cobro.');
    }

    const saldo = saldoPorCobrar(pedido.totalMxn, pedido.cobradoMxn);
    if (importe <= 0) {
      return err('importe_invalido', 'Ingresa un importe valido mayor a $0.00 MXN.');
    }
    if (importe > saldo + 0.01) {
      return err(
        'importe_excede_saldo',
        `El importe ($${importe.toFixed(2)}) supera el saldo por cobrar ($${saldo.toFixed(2)}).`
      );
    }

    const cobradoAntes = pedido.cobradoMxn;
    pedido.cobradoMxn = toMxn(pedido.cobradoMxn + importe);
    const saldoRestante = saldoPorCobrar(pedido.totalMxn, pedido.cobradoMxn);
    pedido.estadoCobro = kgEsIgual(saldoRestante, 0, 0.01)
      ? 'Registrado completo'
      : 'Parcial';

    registrarEvento(estado, {
      persona: PERSONA_COMERCIAL,
      accion: 'Cobro registrado',
      objeto: pedido.id,
      motivo: String(datos?.motivo || 'Registro de cobro recibido'),
      cambio: `Cobrado: $${cobradoAntes.toFixed(2)} → $${pedido.cobradoMxn.toFixed(2)} MXN (Saldo: $${saldoRestante.toFixed(2)} MXN)`
    });

    return ok({
      pedido,
      importe,
      cobradoMxn: pedido.cobradoMxn,
      saldo: saldoRestante,
      estadoCobro: pedido.estadoCobro,
      referencia: String(datos?.referencia || '').trim(),
      medio: String(datos?.medio || '').trim()
    });
  });
}

/**
 * Elige el lote del que sale el volumen: el asignado al pedido o el primero con
 * existencia suficiente.
 */
function seleccionarLoteParaSalida(organizacion, kg, loteAsignado) {
  const lotes = organizacion.lotesList || [];
  if (loteAsignado) {
    const asignado = lotes.find((l) => l.id === loteAsignado);
    if (asignado && toKg(asignado.existenciaKg) + KG_TOLERANCE >= kg) return asignado;
  }
  return lotes.find((l) => toKg(l.existenciaKg) + KG_TOLERANCE >= kg) || null;
}
