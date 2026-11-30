/**
 * Superficie pública del núcleo del asistente.
 *
 * Todo lo exportado aquí es lógica pura: no toca el DOM, no guarda estado
 * global y no hace llamadas de red. Así se puede probar igual en el navegador
 * y en el servidor.
 */

export { normalizeText, tokenize, significantTokens, stripAccents } from './normalize.js';
export { normalizeCompact, extractWeight, extractDay } from './normalize.js';
export { INTENTS, SPACES, getIntentDefinition } from './lexicon.js';
export { matchIntent, availableIntents } from './intents.js';
export {
  findViolations,
  hasForbiddenClaim,
  sanitize,
  FORBIDDEN_PATTERNS
} from './blacklist.js';
export { GUIDES, CONCEPTS, SCREEN_CHIPS, OPENING_CHIPS, BIENVENIDA } from './corpus.js';
export { buildContext, computeJourney, formatWeight } from './context.js';
export { respond, buildOpening } from './responder.js';
export { resolve, opening } from './resolve.js';
export {
  CUERPO,
  ROSTRO,
  POSES_POR_ENCUADRE,
  POSE_POR_TONO,
  TONO_POR_DEFECTO,
  poseDe,
  encuadreDe,
  esPoseConocida,
  escenasDeGuia,
  escenasDeRespuesta
} from './escenas.js';
