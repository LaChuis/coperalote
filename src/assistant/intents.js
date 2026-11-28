/**
 * Motor de coincidencia de intenciones.
 *
 * No usa modelo de lenguaje: compara frases normalizadas contra el lexico.
 * Es determinista, funciona sin conexion y siempre entrega la misma
 * respuesta para la misma pregunta.
 */

import { INTENTS, getIntentDefinition } from './lexicon.js';
import { normalizeText, normalizeCompact, extractWeight, extractDay } from './normalize.js';

/** Pondera una frase por su cantidad de palabras: "que es un lote" vale mas que "lote". */
function scoreIntent(variants, definition) {
  let score = 0;
  const matched = [];

  for (const phrase of definition.phrases) {
    const hit = variants.some((variant) => variant.includes(phrase));
    if (hit) {
      score += phrase.split(' ').length;
      matched.push(phrase);
    }
  }

  return { score, matched };
}

/**
 * Elige la intencion que mejor describe lo que escribió la persona.
 *
 * @param {string} text          Texto libre del usuario.
 * @param {Object} [options]
 * @param {string[]} [options.spaces] Espacios permitidos. Si se omite, se
 *                                  consideran todos.
 */
export function matchIntent(text, options = {}) {
  const normalized = normalizeText(text);
  const slots = {
    kg: null,
    dia: null
  };

  if (!normalized) {
    return {
      id: 'vacio',
      score: 0,
      confidence: 0,
      matched: [],
      slots,
      definition: null
    };
  }

  const weight = extractWeight(normalized);
  if (weight.found) slots.kg = weight.kg;
  slots.dia = extractDay(normalized);

  const allowedSpaces = Array.isArray(options.spaces) ? options.spaces : null;
  const variants = [normalized, normalizeCompact(text)];
  let best = null;

  for (const definition of INTENTS) {
    if (allowedSpaces && definition.spaces) {
      const permitted = definition.spaces.some((space) => allowedSpaces.includes(space));
      if (!permitted) continue;
    }

    const result = scoreIntent(variants, definition);
    if (result.score === 0) continue;

    const isBetter =
      !best ||
      result.score > best.score ||
      (result.score === best.score && result.matched.length > best.matched.length);

    if (isBetter) {
      best = {
        id: definition.id,
        score: result.score,
        matched: result.matched,
        definition
      };
    }
  }

  if (!best) {
    return {
      id: 'sin_match',
      score: 0,
      confidence: 0,
      matched: [],
      slots,
      definition: null
    };
  }

  return {
    id: best.id,
    score: best.score,
    confidence: Math.min(1, best.score / 3),
    matched: best.matched,
    slots,
    definition: getIntentDefinition(best.id)
  };
}

/**
 * Devuelve las intenciones disponibles para un espacio, en el orden en que
 * conviene ofrecerlas. Se usa para construir los botones de sugerencia.
 */
export function availableIntents(spaces) {
  return INTENTS.filter((definition) => {
    if (!definition.spaces) return true;
    if (!Array.isArray(spaces)) return true;
    return definition.spaces.some((space) => spaces.includes(space));
  });
}
