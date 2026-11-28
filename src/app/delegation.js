/**
 * CooperaLote - Delegacion de eventos de la interfaz.
 *
 * Reemplaza los manejadores en linea (onclick="window.CooperaLote...") por
 * atributos declarativos data-action. Ventajas:
 *
 *  - El contrato de interaccion de la aplicacion queda escrito en un solo lugar
 *    (src/app/acciones.js), en vez de repartido en 164 cadenas HTML.
 *  - Los identificadores dejan de interpolarse dentro de cadenas de JavaScript,
 *    que era una superficie de inyeccion.
 *  - Los manejadores se pueden auditar: la tabla de acciones ES la lista de todo
 *    lo que el usuario puede provocar.
 *
 * Este modulo es el mecanismo; el contrato vive en acciones.js.
 */

import { ACCIONES, FORMULARIOS, cerrarCapa } from './acciones.js';

const CooperaLote = (window.CooperaLote = window.CooperaLote || {});

function datosDe(elemento) {
  const datos = {};
  for (const atributo of elemento.attributes) {
    if (!atributo.name.startsWith('data-')) continue;
    const clave = atributo.name.slice(5).replace(/-([a-z])/g, (_, letra) => letra.toUpperCase());
    datos[clave] = atributo.value;
  }
  return datos;
}

function ejecutarAccion(elemento, atributos) {
  const accion = ACCIONES[atributos.action];
  if (!accion) return false;
  if (atributos.close) cerrarCapa(atributos.close);
  accion(atributos);
  return true;
}

/**
 * Cierra los desplegables abiertos cuando el usuario hace clic fuera de ellos.
 */
function cerrarDesplegablesAlClicFuera(evento) {
  const pares = [
    ['.sidebar-space-card', 'navbarSpaceDropdown'],
    ['.navbar-user-wrapper', 'navbarUserDropdown'],
    ['#quickActionDropContainer', 'quickActionDropMenu'],
    ['#p01ActionDropContainer', 'p01ActionDropMenu'],
    ['#filterFlorDropContainer', 'filterFlorDropMenu']
  ];
  for (const [contenedor, desplegable] of pares) {
    const zona = document.querySelector(contenedor);
    if (zona && !zona.contains(evento.target)) {
      document.getElementById(desplegable)?.classList.remove('is-open');
    }
  }
}

function alHacerClic(evento) {
  const elemento = evento.target.closest('[data-action]');
  if (elemento) {
    if (ejecutarAccion(elemento, datosDe(elemento))) {
      evento.preventDefault();
      return;
    }
  }
  cerrarDesplegablesAlClicFuera(evento);
}

function alCambiarValor(evento) {
  const elemento = evento.target.closest('[data-action]');
  if (!elemento) return;
  const datos = datosDe(elemento);
  if (datos.action === 'bascula-weight-change') {
    datos.value = evento.target.value;
  }
  ejecutarAccion(elemento, datos);
}

function alEnviarFormulario(evento) {
  const formulario = evento.target.closest('[data-form]');
  if (!formulario) return;
  evento.preventDefault();
  const manejador = FORMULARIOS[formulario.dataset.form];
  if (manejador) manejador(formulario);
}

function alPulsarEscape(evento) {
  if (evento.key !== 'Escape') return;
  CooperaLote.closeModal?.();
  CooperaLote.toggleMobileSheet?.(false);
  for (const id of [
    'navbarSpaceDropdown',
    'navbarUserDropdown',
    'quickActionDropMenu',
    'quickActionDropContainer',
    'p01ActionDropMenu',
    'p01ActionDropContainer',
    'filterFlorDropMenu',
    'filterFlorDropContainer'
  ]) {
    document.getElementById(id)?.classList.remove('is-open');
  }
}

export function instalarDelegacion() {
  if (document.__cooperaLoteDelegacion) return;
  document.__cooperaLoteDelegacion = true;

  document.addEventListener('click', alHacerClic);
  document.addEventListener('input', alCambiarValor);
  document.addEventListener('change', alCambiarValor);
  document.addEventListener('submit', alEnviarFormulario);
  document.addEventListener('keydown', alPulsarEscape);
}

CooperaLote.ACCIONES = ACCIONES;
CooperaLote.FORMULARIOS = FORMULARIOS;
CooperaLote.instalarDelegacion = instalarDelegacion;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', instalarDelegacion);
} else {
  instalarDelegacion();
}
