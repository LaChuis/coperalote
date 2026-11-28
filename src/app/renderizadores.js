/**
 * CooperaLote - Registro de renderizadores.
 *
 * El router necesita saber que funcion dibuja cada pantalla, pero las pantallas
 * necesitan al router para navegar. Si el router importara directamente el
 * registro de pantallas, ambos modulos se importarian en circulo.
 *
 * Este modulo es el punto de encuentro: las pantallas se registran aqui desde
 * src/main.js y el router lee de aqui. Ninguno de los dos depende del otro.
 */

export const RENDERIZADORES = {};

/** Registra las funciones que dibujan cada pantalla. */
export function registrarRenderizadores(mapa) {
  Object.assign(RENDERIZADORES, mapa);
  return RENDERIZADORES;
}
