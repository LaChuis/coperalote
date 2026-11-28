/**
 * CooperaLote - Registro de renderizadores de pantalla.
 *
 * Cada pantalla se dibuja con una funcion pura que recibe la variante pedida
 * (principal, vacio, offline, conflicto...) y devuelve el HTML. El registro
 * asocia el identificador de la pantalla con su funcion.
 *
 * Los identificadores son estables y son los mismos que usa el registro de
 * navegacion (src/app/registry.js). Una prueba verifica que ambos coincidan.
 */

import * as acceso from './acceso.js';
import * as productor from './productor.js';
import * as organizacion from './organizacion.js';
import * as comercial from './comercial.js';
import * as trazabilidad from './trazabilidad.js';
import * as gestion from './gestion.js';

export const RENDERIZADORES = {
  A01: acceso.renderA01,
  A02: acceso.renderA02,

  P01: productor.renderP01,
  P02: productor.renderP02,
  P03: productor.renderP03,
  P04: productor.renderP04,

  O01: organizacion.renderO01,
  O02: organizacion.renderO02,
  O03: organizacion.renderO03,
  O04: organizacion.renderO04,
  O05: organizacion.renderO05,
  O06: organizacion.renderO06,

  V01: comercial.renderV01,
  V02: comercial.renderV02,
  V03: comercial.renderV03,
  V04: comercial.renderV04,
  V05: comercial.renderV05,
  V06: comercial.renderV06,

  C01a: trazabilidad.renderC01a,
  C01b: trazabilidad.renderC01b,
  C02: trazabilidad.renderC02,
  C03a: trazabilidad.renderC03a,
  C03b: trazabilidad.renderC03b,

  G01: gestion.renderG01,
  G02: gestion.renderG02
};
