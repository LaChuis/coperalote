/**
 * CooperaLote - Folios de registro.
 *
 * Los identificadores son estables y nunca se reutilizan (arquitectura.md: el lote
 * registra sus padres y cada movimiento su comprobante). El codigo legacy tenia
 * dos convenciones distintas para las salidas: "SAL-2026-002" escrito a mano en
 * comercial.js y "SAL-0003" en store.js. Aqui hay una sola.
 */

export const PREFIJOS = {
  produccion: 'PROD',
  entrega: 'ENT',
  lote: 'LOT',
  pedido: 'PED',
  salida: 'SAL'
};

/**
 * Reserva el siguiente folio de un tipo. Muta el contador del estado recibido,
 * por lo que debe invocarse dentro de una transaccion del repositorio.
 *
 * Si se recibe `numeroReservado` (ver data/folioAtomico.js), se usa ese
 * numero -ya reservado de forma atomica contra el backend compartido- en vez
 * de leerlo de la copia local, que con varias cuentas conectadas en vivo
 * puede estar desfasada. El contador local solo se usa como respaldo cuando
 * no hay backend (pruebas, prototipo sin Firebase).
 */
export function siguienteFolio(estado, tipo, numeroReservado) {
  const prefijo = PREFIJOS[tipo];
  if (!prefijo) throw new Error(`Tipo de folio desconocido: ${tipo}`);
  if (!estado.counters) estado.counters = {};
  const numero = numeroReservado !== null && numeroReservado !== undefined
    ? Math.max(1, Math.floor(Number(numeroReservado) || 1))
    : Math.max(1, Math.floor(Number(estado.counters[tipo]) || 1));
  estado.counters[tipo] = Math.max(Math.floor(Number(estado.counters[tipo]) || 1), numero + 1);
  return `${prefijo}-${String(numero).padStart(4, '0')}`;
}

/**
 * Comprobante de bascula derivado del folio de entrega.
 */
export function comprobanteDeEntrega(folioEntrega) {
  const numero = String(folioEntrega || '').split('-')[1] || '0001';
  return `COMP-${numero}`;
}
