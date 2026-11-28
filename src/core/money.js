/**
 * CooperaLote - Nucleo de importes en pesos mexicanos.
 *
 * Regla del sistema: los importes se muestran con dos decimales y con la separacion
 * de miles propia de Mexico (sistema.md §4). El codigo legacy repite esta cadena
 * toLocaleString en 17 lugares distintos; aqui queda una sola.
 */

export const MXN_DECIMALS = 2;
export const MXN_TOLERANCE = 0.01;

const FORMATO_MXN = new Intl.NumberFormat('es-MX', {
  minimumFractionDigits: MXN_DECIMALS,
  maximumFractionDigits: MXN_DECIMALS
});

export function toMxn(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMxnNumber(value) {
  return FORMATO_MXN.format(toMxn(value));
}

export function formatMxn(value) {
  return `$${formatMxnNumber(value)} MXN`;
}

export function mxnEsIgual(a, b, tolerancia = MXN_TOLERANCE) {
  return Math.abs(toMxn(a) - toMxn(b)) <= tolerancia;
}

export function sumarMxn(a, b) {
  return toMxn(toMxn(a) + toMxn(b));
}

export function restarMxn(a, b) {
  return toMxn(toMxn(a) - toMxn(b));
}

export function saldoPorCobrar(total, cobrado) {
  return Math.max(0, restarMxn(total, cobrado));
}
