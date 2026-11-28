/**
 * CooperaLote - Nucleo de fechas y periodos.
 *
 * El prototipo guarda la fecha ya formateada para pantalla ("05 nov 2026"), lo que
 * impide ordenar ni filtrar por periodo (sistema.md §6 exige filtros por periodo).
 * Aqui se separa la fecha ISO (maquina) de la presentacion (persona).
 */

const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic'
];

/** Fecha canonica del caso base documentado en sistema.md §7. */
export const FECHA_BASE_ISO = '2026-11-05';

export function esIsoValida(iso) {
  if (typeof iso !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [a, m, d] = iso.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const fecha = new Date(a, m - 1, d);
  return fecha.getFullYear() === a && fecha.getMonth() === m - 1 && fecha.getDate() === d;
}

export function isoDesdePartes(anio, mes, dia) {
  const y = String(anio).padStart(4, '0');
  const m = String(mes).padStart(2, '0');
  const d = String(dia).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Convierte "05 nov 2026" a "2026-11-05". Devuelve null si no se reconoce. */
export function isoDeDisplay(texto) {
  if (typeof texto !== 'string') return null;
  const coincidencia = texto.trim().match(/^(\d{1,2})\s+([a-zA-Zñ]{3})\s+(\d{4})$/);
  if (!coincidencia) return null;
  const dia = Number(coincidencia[1]);
  const mes = MESES.indexOf(coincidencia[2].toLowerCase());
  const anio = Number(coincidencia[3]);
  if (mes < 0) return null;
  return isoDesdePartes(anio, mes + 1, dia);
}

/** Convierte "2026-11-05" a "05 nov 2026". */
export function displayDeIso(iso) {
  if (!esIsoValida(iso)) return '';
  const [anio, mes, dia] = iso.split('-').map(Number);
  return `${String(dia).padStart(2, '0')} ${MESES[mes - 1]} ${anio}`;
}

/** Periodo de agrupacion, por ejemplo "nov 2026". */
export function periodoDeIso(iso) {
  if (!esIsoValida(iso)) return '';
  const [anio, mes] = iso.split('-').map(Number);
  return `${MESES[mes - 1]} ${anio}`;
}

export function isoActual() {
  const ahora = new Date();
  return isoDesdePartes(ahora.getFullYear(), ahora.getMonth() + 1, ahora.getDate());
}

/** Normaliza cualquier representacion de fecha a ISO; cae en la fecha base si no puede. */
export function normalizarIso(iso, respaldo = FECHA_BASE_ISO) {
  if (esIsoValida(iso)) return iso;
  const derivado = isoDeDisplay(iso);
  if (derivado) return derivado;
  return respaldo;
}

export function compararIso(a, b) {
  const isoA = normalizarIso(a);
  const isoB = normalizarIso(b);
  if (isoA === isoB) return 0;
  return isoA < isoB ? -1 : 1;
}
