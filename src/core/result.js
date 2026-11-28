/**
 * CooperaLote - Resultado de operacion de dominio.
 *
 * Toda operacion devuelve un Result en lugar de lanzar excepciones: el prototipo
 * muestra el motivo en pantalla y no debe interrumpir el flujo con errores no
 * previstos (sistema.md §4, regla de error asociado al campo).
 */

export function ok(valor) {
  return { ok: true, valor, error: null };
}

export function err(codigo, mensaje, detalle = null) {
  return { ok: false, valor: null, error: { codigo, mensaje, detalle } };
}

export function esOk(resultado) {
  return Boolean(resultado && resultado.ok);
}

export function valorDe(resultado, respaldo = null) {
  return esOk(resultado) ? resultado.valor : respaldo;
}

export function mensajeDe(resultado, respaldo = '') {
  if (esOk(resultado)) return '';
  return resultado.error?.mensaje || respaldo;
}

export function codigoDe(resultado, respaldo = 'desconocido') {
  return esOk(resultado) ? respaldo : resultado.error.codigo;
}
