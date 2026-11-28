/**
 * CooperaLote - Escapado de texto para HTML.
 *
 * Todo dato que venga del store o de la persona usuaria se inserta en el
 * marcado a traves de esta funcion. La interfaz tambien recibe datos por
 * atributos data-*, donde el valor ya escapa el navegador.
 */

export function escapeHtml(valor) {
  if (valor === null || valor === undefined) return '';
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
