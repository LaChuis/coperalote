/**
 * CooperaLote - Nucleo de unidades y magnitudes.
 *
 * Funciones puras: sin DOM, sin estado, sin I/O. Es la base sobre la que se construyen
 * las reglas de negocio y las pruebas automaticas (docs/ARQUITECTURA-TECNICA.md §2).
 *
 * Regla del sistema: los kilogramos se guardan con dos decimales y se comparan con
 * tolerancia, porque la bascula no es exacta (arquitectura.md, tabla de entidades).
 */

export const KG_DECIMALS = 2;
export const KG_TOLERANCE = 0.01;
export const MXN_DECIMALS = 2;

/** Presentaciones declaradas por la organizacion. El factor es kg por unidad. */
export const PRESENTACIONES = [
  { id: '500g', texto: 'Frasco de vidrio 500 g', gramos: 500, factorKg: 0.5 },
  { id: '1kg', texto: 'Frasco de vidrio 1 kg', gramos: 1000, factorKg: 1 },
  { id: '25kg', texto: 'Cubeta grado alimenticio 25 kg', gramos: 25000, factorKg: 25 }
];

export function presentacionPorId(id) {
  return PRESENTACIONES.find((p) => p.id === id) || null;
}

export function presentacionPorFactor(factorKg) {
  return PRESENTACIONES.find((p) => Math.abs(p.factorKg - Number(factorKg)) < 0.0001) || null;
}

export function roundKg(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function toKg(value) {
  const n = Number(value);
  return Number.isFinite(n) ? roundKg(n) : 0;
}

export function formatKgNumber(value) {
  return toKg(value).toFixed(KG_DECIMALS);
}

export function formatKg(value) {
  return `${formatKgNumber(value)} kg`;
}

/**
 * Equivalencia degevdose: 40 unidades de 500 g equivalen a 20.00 kg.
 * Nunca se suman unidades a kilogramos directamente (sistema.md §6 V04).
 */
export function presentacionAKg(unidades, factorKg) {
  const u = Number(unidades) || 0;
  const f = Number(factorKg) || 0;
  return roundKg(u * f);
}

export function sumarKg(a, b) {
  return roundKg(toKg(a) + toKg(b));
}

export function restarKg(a, b) {
  return roundKg(toKg(a) - toKg(b));
}

export function kgEsIgual(a, b, tolerancia = KG_TOLERANCE) {
  return Math.abs(toKg(a) - toKg(b)) <= tolerancia;
}

export function kgEsPositivo(value) {
  return toKg(value) > 0;
}

export function kgNoNegativo(value) {
  return Math.max(0, toKg(value));
}
