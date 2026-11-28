/**
 * Puente entre el núcleo puro y el navegador.
 *
 * Se carga como módulo y publica la API del asistente en
 * `window.CooperaLote.Assistant` para que la interfaz de la chat pueda
 * usarla sin necesidad de un sistema de módulos en el resto del código.
 */

import * as assistant from './index.js';

window.CooperaLote = window.CooperaLote || {};
window.CooperaLote.Assistant = assistant;

window.dispatchEvent(
  new CustomEvent('cooperalote:assistant-ready', {
    detail: { modulo: 'asistente' }
  })
);
