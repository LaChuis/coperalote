/**
 * CooperaLote - Vocabulario canonico de estados.
 *
 * sistema.md §6 fija las denominaciones exactas por pantalla y §4 exige que la misma
 * denominacion se use en lista, detalle y reporte. El codigo legacy emitia tres
 * nombres para un mismo hecho ("Recibida", "Recibida completa", "Recibida con
 * diferencia"), lo que rompe la lectura del historial.
 *
 * Aqui vive el vocabulario y la normalizacion que traduce las variantes legacy
 * hacia la denominacion canonica.
 */

export const ESTADO_ENTREGA = {
  BORRADOR: 'Borrador',
  ENVIADA: 'Enviada',
  EN_REVISION: 'En revisión',
  RECIBIDA: 'Recibida',
  CON_DIFERENCIA: 'Con diferencia',
  CANCELADA: 'Cancelada'
};

export const ESTADO_PEDIDO = {
  BORRADOR: 'Borrador',
  CONFIRMADO: 'Confirmado',
  CANCELADO: 'Cancelado'
};

export const ESTADO_ENTREGA_PEDIDO = {
  SIN_PREPARAR: 'Sin preparar',
  PREPARADO: 'Preparado',
  PARCIAL: 'Parcial',
  ENTREGADO: 'Entregado'
};

export const ESTADO_COBRO = {
  SIN_COBRO: 'Sin cobro registrado',
  PARCIAL: 'Parcial',
  REGISTRADO_COMPLETO: 'Registrado completo'
};

export const ESTADO_LOTE = {
  DISPONIBLE: 'Disponible',
  ASIGNADO: 'Asignado',
  AGOTADO: 'Agotado'
};

export const ESTADO_EVIDENCIA = {
  PENDIENTE: 'Pendiente de revisión',
  REVISADO: 'Revisado',
  REQUIERE_CORRECCION: 'Requiere corrección'
};

export const ESTADO_COLA = {
  POR_ENVIAR: 'Por enviar',
  ENVIANDO: 'Enviando',
  REQUIERE_REVISION: 'Requiere revisión',
  RECHAZADO: 'Rechazado',
  CONFIRMADO: 'Confirmado'
};

export const ESTADO_COSECHA = {
  DISPONIBLE: 'Disponible',
  COMPROMETIDA: 'Comprometida en entrega'
};

const SINONIMOS = [
  [/^recibida completa$/i, ESTADO_ENTREGA.RECIBIDA],
  [/^recibida con diferencia$/i, ESTADO_ENTREGA.CON_DIFERENCIA],
  [/^disponible propio$/i, ESTADO_COSECHA.DISPONIBLE],
  [/^pendiente de despacho$/i, ESTADO_ENTREGA_PEDIDO.SIN_PREPARAR],
  [/^pendiente \(\$0\.00\)$/i, ESTADO_COBRO.SIN_COBRO],
  [/^liquidado 100%$/i, ESTADO_COBRO.REGISTRADO_COMPLETO],
  [/^parcial \(.*\)$/i, ESTADO_COBRO.PARCIAL],
  [/^entregado \(.*\)$/i, ESTADO_ENTREGA_PEDIDO.ENTREGADO]
];

function normalizar(texto) {
  return String(texto || '')
    .trim()
    .toLowerCase();
}

/**
 * Traduce una denominacion legacy o variante a su forma canonica.
 * Devuelve la entrada original si no existe un sinonimo conocido.
 */
export function normalizarEstado(texto) {
  if (texto === null || texto === undefined || texto === '') return texto;
  const bruto = String(texto);
  const clave = normalizar(bruto);
  for (const [patron, canonico] of SINONIMOS) {
    if (patron.test(clave)) return canonico;
  }
  return bruto;
}

/** Compara dos estados ignorando diferencias de capitalizacion y acentos. */
export function estadosEquivalentes(a, b) {
  return normalizar(a).localeCompare(normalizar(b), 'es', { sensitivity: 'base' }) === 0;
}

export function esEstadoEntregaFinal(estado) {
  const canonico = normalizarEstado(estado);
  return canonico === ESTADO_ENTREGA.RECIBIDA || canonico === ESTADO_ENTREGA.CON_DIFERENCIA;
}

export function esEstadoEntregaAbierto(estado) {
  const canonico = normalizarEstado(estado);
  return canonico === ESTADO_ENTREGA.BORRADOR || canonico === ESTADO_ENTREGA.ENVIADA;
}
