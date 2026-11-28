/**
 * CooperaLote - Superficie global de compatibilidad.
 *
 * Durante la transicion del nucleo legado a modulos ES, algunas partes siguen
 * publicando funciones en window.CooperaLote. Este modulo es el unico lugar
 * donde se define ese objeto, para que todos los modulos compartan la misma
 * referencia.
 *
 * Cuando la transicion termine, este modulo puede desaparecer y las pantallas
 * importaran directamente lo que necesiten.
 */

export const CooperaLote = (globalThis.CooperaLote = globalThis.CooperaLote || {});
