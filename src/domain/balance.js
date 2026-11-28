/**
 * CooperaLote - Balance e invariantes del sistema.
 *
 * La regla que sostiene todo el proyecto (arquitectura.md):
 *   entradas = salidas + perdidas documentadas + existencias
 *
 * Ademas el prototipo separa tres saldos que la documentacion exige distinguir:
 *   existencia fisica / comprometido / disponible
 *   (sistema.md §6 O05: "Disponible = existencia utilizable menos compromisos activos")
 *
 * Estas funciones son puras: reciben el estado y devuelven numeros o un reporte de
 * violaciones. No mutan nada, de modo que pueden probarse sin navegador.
 */

import { kgEsIgual, kgNoNegativo, roundKg, KG_TOLERANCE } from '../core/units.js';
import { mxnEsIgual } from '../core/money.js';

export function totalCosechadoKg(state) {
  const cosechas = state?.productor?.cosechas || [];
  return roundKg(cosechas.reduce((total, c) => total + (Number(c.kg) || 0), 0));
}

export function existenciaDeLotes(state) {
  const lotes = state?.organizacion?.lotesList || [];
  return roundKg(lotes.reduce((total, l) => total + (Number(l.existenciaKg) || 0), 0));
}

export function computeBalance(state) {
  const org = state?.organizacion || {};
  const prod = state?.productor || {};

  const fisico = roundKg(org.bodegaKg || 0);
  const comprometido = roundKg(org.comprometidoKg || 0);
  const disponible = roundKg(fisico - comprometido);

  return {
    organizacion: {
      entradas: roundKg(org.entradasKg || 0),
      salidas: roundKg(org.salidasKg || 0),
      perdidas: roundKg(org.perdidasKg || 0),
      fisico,
      comprometido,
      disponible,
      lotesFormados: (org.lotesList || []).length,
      existenciaLotes: existenciaDeLotes(state)
    },
    productor: {
      disponible: roundKg(prod.disponibleKg || 0),
      enRevision: roundKg(prod.enRevisionKg || 0),
      enAclaracion: roundKg(prod.enAclaracionKg || 0),
      recibida: roundKg(prod.recibidaKg || 0),
      cosechado: totalCosechadoKg(state)
    },
    comercial: {
      porCobrar: roundKg(
        (org.pedidosList || []).reduce(
          (total, p) => total + Math.max(0, (Number(p.totalMxn) || 0) - (Number(p.cobradoMxn) || 0)),
          0
        )
      )
    }
  };
}

/**
 * Revisa las reglas que el sistema no puede violar.
 * Devuelve { ok, violaciones: [{ codigo, mensaje }] }.
 */
export function assertInvariants(state) {
  const violaciones = [];
  const balance = computeBalance(state);
  const org = state?.organizacion || {};
  const prod = state?.productor || {};

  if (!kgEsIgual(
      balance.organizacion.entradas,
      balance.organizacion.salidas + balance.organizacion.perdidas + balance.organizacion.fisico
    )) {
    violaciones.push({
      codigo: 'balance_descuadrado',
      mensaje:
        `El balance no cuadra: entradas ${balance.organizacion.entradas} kg != salidas ` +
        `${balance.organizacion.salidas} + perdidas ${balance.organizacion.perdidas} + ` +
        `existencias ${balance.organizacion.fisico} kg.`
    });
  }

  if (balance.organizacion.comprometido < 0) {
    violaciones.push({
      codigo: 'comprometido_negativo',
      mensaje: `El saldo comprometido no puede ser negativo (${balance.organizacion.comprometido} kg).`
    });
  }

  if (balance.organizacion.fisico < 0) {
    violaciones.push({
      codigo: 'existencia_negativa',
      mensaje: `La existencia fisica no puede ser negativa (${balance.organizacion.fisico} kg).`
    });
  }

  if (balance.organizacion.disponible < -KG_TOLERANCE) {
    violaciones.push({
      codigo: 'compromiso_mayor_a_existencia',
      mensaje:
        `Lo comprometido (${balance.organizacion.comprometido} kg) supera la existencia fisica ` +
        `(${balance.organizacion.fisico} kg).`
    });
  }

  if (kgEsIgual(balance.organizacion.existenciaLotes, balance.organizacion.fisico) === false) {
    violaciones.push({
      codigo: 'lotes_desalineados_con_bodega',
      mensaje:
        `La existencia de los lotes (${balance.organizacion.existenciaLotes} kg) no coincide con ` +
        `la bodega (${balance.organizacion.fisico} kg).`
    });
  }

  const saldoPropio = roundKg(balance.productor.disponible + balance.productor.enRevision);
  if (saldoPropio > balance.productor.cosechado + KG_TOLERANCE) {
    violaciones.push({
      codigo: 'produccion_propia_duplicada',
      mensaje:
        `El saldo propio (${saldoPropio} kg) supera lo cosechado (${balance.productor.cosechado} kg): ` +
        `un volumen esta disponible dos veces.`
    });
  }

  for (const lote of org.lotesList || []) {
    const entrada = Number(lote.entradaKg) || 0;
    const salida = Number(lote.salidaKg) || 0;
    const perdida = Number(lote.perdidasKg) || 0;
    const existencia = Number(lote.existenciaKg) || 0;
    if (!kgEsIgual(entrada - salida - perdida, existencia)) {
      violaciones.push({
        codigo: 'lote_descuadrado',
        mensaje:
          `El lote ${lote.id} no cuadra: entrada ${entrada} - salida ${salida} - perdidas ` +
          `${perdida} != existencia ${existencia} kg.`
      });
    }
  }

  for (const pedido of org.pedidosList || []) {
    const total = Number(pedido.totalMxn) || 0;
    const cobrado = Number(pedido.cobradoMxn) || 0;
    if (cobrado - total > 0.01) {
      violaciones.push({
        codigo: 'cobro_excede_total',
        mensaje: `El pedido ${pedido.id} tiene cobrado (${cobrado}) mayor que su total (${total}).`
      });
    }
    const esperado = roundKg((Number(pedido.unidades) || 0) * (Number(pedido.precioUnitario) || 0));
    if (!mxnEsIgual(esperado, pedido.totalMxn, 0.05)) {
      violaciones.push({
        codigo: 'total_pedido_incoherente',
        mensaje:
          `El pedido ${pedido.id} no cuadra: ${pedido.unidades} x ${pedido.precioUnitario} ` +
          `!= ${pedido.totalMxn} MXN.`
      });
    }
  }

  if (Number(prod.enAclaracionKg || 0) < 0) {
    violaciones.push({
      codigo: 'aclaracion_negativa',
      mensaje: 'La diferencia por aclarar no puede ser negativa.'
    });
  }

  return { ok: violaciones.length === 0, violaciones };
}

/** Version resumida del balance para las tarjetas de resumen de las pantallas. */
export function balanceResumido(state) {
  const b = computeBalance(state);
  return {
    fisico: b.organizacion.fisico,
    comprometido: b.organizacion.comprometido,
    disponible: kgNoNegativo(b.organizacion.disponible),
    porCobrar: b.comercial.porCobrar,
    propioDisponible: b.productor.disponible,
    propioEnRevision: b.productor.enRevision,
    propioEnAclaracion: b.productor.enAclaracion
  };
}
