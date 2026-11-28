/**
 * CooperaLote - Bitacora de auditoria.
 *
 * arquitectura.md define el evento de auditoria como parte del modelo: actor, hora,
 * operacion y referencia. sistema.md §6 C03b exige que los eventos nunca se borren y
 * que cada uno muestre la comparacion antes/despues.
 *
 * El codigo legacy solo registraba recepciones (operations.js), por lo que la
 * bitacora nunca mostraba la actividad comercial. Aqui toda operacion que altera
 * saldos o estados pasa por registrarEvento.
 */

import { normalizarIso, isoActual } from '../core/dates.js';

export const PERSONA_OPERACION = 'Operación de organización';
export const PERSONA_COMERCIAL = 'Comercial';
export const PERSONA_PRODUCTOR = 'Productor';
export const PERSONA_GESTION = 'Administración del espacio';

function siguienteSecuencia(state) {
  if (!state.organizacion.auditSeq) state.organizacion.auditSeq = 0;
  state.organizacion.auditSeq += 1;
  return state.organizacion.auditSeq;
}

/**
 * Anota un evento en la bitacora. Se inserta al inicio de la lista para que la
 * pantalla C03b muestre primero lo mas reciente.
 */
export function registrarEvento(state, evento) {
  if (!state.organizacion) return state;
  if (!Array.isArray(state.organizacion.historialEventos)) {
    state.organizacion.historialEventos = [];
  }
  const secuencia = siguienteSecuencia(state);
  state.organizacion.historialEventos.unshift({
    secuencia,
    fecha: evento.fecha || `${normalizarIso(isoActual())} 12:40`,
    persona: evento.persona || PERSONA_OPERACION,
    accion: evento.accion,
    objeto: evento.objeto || '',
    motivo: evento.motivo || '',
    cambio: evento.cambio || ''
  });
  return state;
}
