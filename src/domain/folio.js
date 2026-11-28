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
 */
export function siguienteFolio(estado, tipo) {
  const prefijo = PREFIJOS[tipo];
  if (!prefijo) throw new Error(`Tipo de folio desconocido: ${tipo}`);
  if (!estado.counters) estado.counters = {};
  const numero = Math.max(1, Math.floor(Number(estado.counters[tipo]) || 1));
  estado.counters[tipo] = numero + 1;
  return `${prefijo}-${String(numero).padStart(4, '0')}`;
}

/**
 * Comprobante de bascula derivado del folio de entrega.
 */
export function comprobanteDeEntrega(folioEntrega) {
  const numero = String(folioEntrega || '').split('-')[1] || '0001';
  return `COMP-${numero}`;
}
