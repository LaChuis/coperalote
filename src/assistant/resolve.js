/**
 * Orquestador del asistente.
 *
 * Recibe lo que la persona escribió y el contexto actual, y devuelve una
 * respuesta lista para mostrar. El texto final siempre pasa por la lista
 * negra antes de entregarse.
 */

import { matchIntent } from './intents.js';
import { respond, buildOpening } from './responder.js';
import { sanitize } from './blacklist.js';

/**
 * @param {string} text      Texto libre escrito por la persona.
 * @param {Object} context   Contexto construido con `buildContext`.
 * @param {Object} [options]
 * @param {string[]} [options.spaces] Espacios permitidos. Por defecto, solo
 *                                  el espacio abierto.
 */
export function resolve(text, context, options = {}) {
  const activeSpace = context ? context.espacio : 'acceso';
  const spaces =
    Array.isArray(options.spaces) && options.spaces.length > 0
      ? options.spaces
      : activeSpace === 'acceso'
        ? null
        : [activeSpace];

  const intent = matchIntent(text, { spaces });
  const draft = respond(intent, context);
  const { text: safeText, violations } = sanitize(draft.texto);

  return {
    ...draft,
    texto: safeText,
    intent: intent.id,
    confianza: intent.confidence,
    violations
  };
}

/** Mensaje de apertura del chat, con el mismo control de reglas. */
export function opening(context) {
  const draft = buildOpening(context);
  const { text: safeText, violations } = sanitize(draft.texto);
  return { ...draft, texto: safeText, violations };
}
