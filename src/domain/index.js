/**
 * CooperaLote - Fachada del dominio.
 *
 * Punto unico de entrada a las operaciones. Las pantallas y la capa legada
 * importan de aqui y no de los archivos internos, de modo que la estructura del
 * dominio puede moverse sin tocar la interfaz.
 */

export * from './operations/produccion.js';
export * from './operations/entrega.js';
export * from './operations/comercial.js';
export * from './operations/inventario.js';
export * from './operations/padron.js';
export * from './operations/equipo.js';
export * from './operations/sesion.js';
export * from './operations/trazabilidad.js';

export { registrarEvento } from './audit.js';
export { assertInvariants, computeBalance, balanceResumido } from './balance.js';
export { siguienteFolio, comprobanteDeEntrega } from './folio.js';
