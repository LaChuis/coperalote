/**
 * Normalizacion de texto en espanol para el motor de intenciones.
 *
 * Nucleo puro: no toca el DOM, no depende de Node y no hace llamadas de red.
 * Vive en `src/` para poder probarse con `node --test` y reutilizarse igual
 * en el navegador y en el servidor.
 */

/**
 * Palabras vacias. No se incluyen verbos de uso frecuente como "tengo" o
 * "como" porque forman parte de las frases que el usuario escribe para
 * pedir informacion ("cuanto tengo", "como entrego mi miel").
 */
const STOPWORDS = new Set([
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'un',
  'una',
  'unos',
  'unas',
  'y',
  'o',
  'u',
  'que',
  'en',
  'con',
  'por',
  'para',
  'mi',
  'me',
  'se',
  'su',
  'sus',
  'lo',
  'al',
  'es',
  'son',
  'esta',
  'este',
  'esto',
  'esa',
  'ese',
  'hay',
  'muy',
  'ya',
  'the'
]);

/** Quita los acentos de una cadena sin alterar el resto de los caracteres. */
export function stripAccents(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Deja el texto en una forma comparable: minusculas, sin acentos, sin signos
 * de puntuacion y con espacios simples.
 */
export function normalizeText(value) {
  if (typeof value !== 'string') return '';
  return stripAccents(value.toLowerCase())
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Divide el texto normalizado en palabras. */
export function tokenize(value) {
  const normalized = normalizeText(value);
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

/** Devuelve solo las palabras con significado, sin las palabras vacias. */
export function significantTokens(value) {
  return tokenize(value).filter((token) => !STOPWORDS.has(token));
}

/**
 * Extrae un peso en kilogramos del texto libre.
 * Acepta "100 kg", "100 kilos" y "100.5 kg".
 * Sin unidad explícita no se supone que el número sea un peso.
 */
export function extractWeight(value) {
  if (typeof value !== 'string') return { kg: null, found: false };

  const match = stripAccents(value.toLowerCase()).match(
    /(\d+(?:[.,]\d+)?)\s*(kg|kilos?|kilogramos?|kgs?)\b/
  );
  if (!match) return { kg: null, found: false };

  const parsed = Number.parseFloat(match[1].replace(',', '.'));
  if (!Number.isFinite(parsed)) return { kg: null, found: false };

  return { kg: parsed, found: true };
}

/** Artículos que no aportan significado al comparar frases. */
const ARTICLES = new Set(['un', 'una', 'unos', 'unas', 'el', 'la', 'los', 'las', 'lo']);

/**
 * Variante compacta del texto: sin artículos.
 * Permite que "quiero levantar un pedido" coincida con "levantar pedido".
 */
export function normalizeCompact(value) {
  const tokens = tokenize(value).filter((token) => !ARTICLES.has(token));
  return tokens.join(' ');
}

/** Detecta referencias relativas al dia para poder proponer una fecha. */
export function extractDay(value) {
  const normalized = normalizeText(value);
  if (!normalized) return null;
  if (/(^|\s)hoy(\s|$)/.test(normalized)) return 'hoy';
  if (/(^|\s)ayer(\s|$)/.test(normalized)) return 'ayer';
  if (/(^|\s)manana(\s|$)/.test(normalized)) return 'manana';
  return null;
}

/** Indica si el texto contiene al menos una de las frases indicadas. */
export function containsAny(normalizedText, phrases) {
  if (!normalizedText) return false;
  return phrases.some((phrase) => normalizedText.includes(phrase));
}
