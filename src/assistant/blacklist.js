/**
 * Reglas que el asistente no puede romper.
 *
 * El sistema no certifica miel, no ordena pagos, no inventa contactos de
 * soporte y no resuelve solo los conflictos de stock. Estas reglas se aplican
 * a todo texto que el asistente produce y se verifican con pruebas automáticas
 * (`tests/assistant/blacklist.test.js`).
 *
 * Hay dos clases de regla:
 *  - `affirmative`: la frase siempre es una afirmación indebida.
 *  - `negationAware`: la frase solo es indebida si no está negada. Sirve para
 *    que el asistente pueda decir "revisado no significa certificación" sin que
 *    el filtro lo bloquee.
 */

/** Correos que sí pueden mencionarse porque existen en el equipo configurado. */
export const ALLOWED_CONTACTS = Object.freeze([
  'operacion@cooperalote.mx',
  'comercial@cooperalote.mx',
  'revision@cooperalote.mx',
  'productor@ejemplo.mx'
]);

/** Ventana de contexto, en caracteres, para detectar una negación previa. */
const NEGATION_WINDOW = 45;

const NEGATION_MARKERS = /\b(no|nunca|jam[aá]s|sin|tampoco|ni)\b/i;

export const FORBIDDEN_PATTERNS = Object.freeze([
  {
    id: 'certificacion_afirmada',
    mode: 'affirmative',
    re: /\b(?:100\s?%\s?miel|puro de monte|pura de monte|grado (?:de )?exportaci[oó]n|exportaci[oó]n peninsular|trazabilidad total)\b/i,
    replacement: 'informado por la organización'
  },
  {
    id: 'norma_tecnica_inventada',
    mode: 'affirmative',
    re: /\b(?:torrey|hmf|pureza c4|sha-?256|norma eu)\b/i,
    replacement: 'el criterio técnico de la organización'
  },
  {
    id: 'promesa_de_exportacion',
    mode: 'affirmative',
    re: /\b(?:norma de exportaci[oó]n|para exportaci[oó]n|lotes? de exportaci[oó]n|rutas? de exportaci[oó]n)\b/i,
    replacement: 'conforme a lo que indique la organización'
  },
  {
    id: 'dictamen_pureza',
    mode: 'affirmative',
    re: /\b(?:dictamen de pureza|dictamen de an[aá]lisis de calidad y pureza)\b/i,
    replacement: 'el registro de revisión de la organización'
  },
  {
    id: 'confianza_total',
    mode: 'affirmative',
    re: /\bconfianza total\b/i,
    replacement: 'la información declarada por la organización'
  },
  {
    id: 'accion_financiera',
    mode: 'affirmative',
    re: /\by[aá] (?:cobr[oóeé]|transfer[oóií]|pag(?:[oó]|u?[eé])|hice la transferencia)(?![a-záéíóúüñ])/i,
    replacement: 'registro pendiente de revisión'
  },
  {
    id: 'resolucion_automatica',
    mode: 'affirmative',
    re: /\by[aá] lo (?:resolv|correg|arregl)[a-záéíóúüñ]*(?![a-záéíóúüñ])/i,
    replacement: 'pendiente de que alguien lo revise'
  },
  {
    id: 'certificacion',
    mode: 'negationAware',
    re: /\bcertific[a-záéíóúüñ]*/i,
    replacement: 'informado por la organización'
  },
  {
    id: 'garantia',
    mode: 'negationAware',
    re: /\bgarantiz[a-záéíóúüñ]*/i,
    replacement: 'informado por la organización'
  },
  {
    id: 'falsa_sincronizacion',
    mode: 'negationAware',
    re: /\bsincroniz[a-záéíóúüñ]+ con el servidor\b/i,
    replacement: 'guardado en este dispositivo'
  },
  {
    id: 'contacto_inventado',
    mode: 'contact',
    re: /[\w.+-]+@[\w-]+\.[\w.]+/g,
    replacement: 'la persona responsable del espacio'
  }
]);

/** Indica si la aparición de la coincidencia está negada en el texto previo. */
function isNegated(text, index) {
  const start = Math.max(0, index - NEGATION_WINDOW);
  const before = text.slice(start, index);
  return NEGATION_MARKERS.test(before);
}

/**
 * Revisa un texto y devuelve las reglas que incumple.
 * @returns {{id: string, matches: string[]}[]}
 */
export function findViolations(text) {
  if (typeof text !== 'string' || !text) return [];
  const violations = [];

  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.mode === 'contact') {
      const found = text.match(rule.re) || [];
      const unexpected = found.filter((mail) => !ALLOWED_CONTACTS.includes(mail.toLowerCase()));
      if (unexpected.length > 0) violations.push({ id: rule.id, matches: unexpected });
      continue;
    }

    const flags = rule.re.flags.includes('g') ? rule.re.flags : `${rule.re.flags}g`;
    const scanner = new RegExp(rule.re.source, flags);
    const matches = [...text.matchAll(scanner)];
    if (matches.length === 0) continue;

    const offending = matches.filter((match) => {
      if (rule.mode === 'affirmative') return true;
      return !isNegated(text, match.index);
    });

    if (offending.length > 0) {
      violations.push({ id: rule.id, matches: offending.map((match) => match[0]) });
    }
  }

  return violations;
}

/** Indica si el texto rompe alguna regla. */
export function hasForbiddenClaim(text) {
  return findViolations(text).length > 0;
}

/**
 * Sustituye las expresiones prohibidas por una formulación neutra.
 * El texto resultante es presentable: el asistente no anuncia un filtro.
 */
export function sanitize(text) {
  if (typeof text !== 'string' || !text) return { text: '', violations: [] };

  let result = text;
  const violations = [];

  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.mode === 'contact') {
      const found = result.match(rule.re) || [];
      const unexpected = found.filter((mail) => !ALLOWED_CONTACTS.includes(mail.toLowerCase()));
      if (unexpected.length === 0) continue;
      violations.push({ id: rule.id, matches: unexpected });
      result = result.replace(rule.re, rule.replacement);
      continue;
    }

    const flags = rule.re.flags.includes('g') ? rule.re.flags : `${rule.re.flags}g`;
    const scanner = new RegExp(rule.re.source, flags);
    const matches = [...result.matchAll(scanner)];
    if (matches.length === 0) continue;

    let rebuilt = '';
    let cursor = 0;
    let count = 0;

    for (const match of matches) {
      if (rule.mode === 'negationAware' && isNegated(result, match.index)) continue;
      rebuilt += result.slice(cursor, match.index) + rule.replacement;
      cursor = match.index + match[0].length;
      count += 1;
    }

    if (count === 0) continue;
    rebuilt += result.slice(cursor);
    violations.push({ id: rule.id, matches: [] });
    result = rebuilt;
  }

  return { text: result, violations };
}
