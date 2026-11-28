/**
 * CooperaLote - Fachada del dominio.
 *
 * Punto unico de entrada a las operaciones. Las pantallas y la capa legada
 * importan de aqui y no de los archivos internos, de modo que la estructura del
 * dominio puede moverse sin tocar la interfaz.
 */

export * from './produccion.js';
export * from './entrega.js';
export * from './comercial.js';
export * from './inventario.js';
export * from './padron.js';
export * from './equipo.js';
export * from './sesion.js';
export * from './trazabilidad.js';

export { registrarEvento } from '../audit.js';
export { assertInvariants, computeBalance, balanceResumido } from '../balance.js';
export { siguienteFolio, comprobanteDeEntrega } from '../folio.js';
