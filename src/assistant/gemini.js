/**
 * CooperaLote - Cliente directo de Gemini (Google AI Studio).
 *
 * Decision de prototipo local (no desplegado publicamente): la clave vive en
 * ".env" (ver .env.example) y tools/serve.mjs la sirve al navegador via
 * "env-config.js", igual que el config de Firebase.
 *
 * A diferencia del config de Firebase, esta clave SI es secreta de verdad:
 * cualquiera que abra las herramientas de desarrollador en la pagina puede
 * leerla. Es un riesgo aceptado explicitamente para este prototipo mientras
 * corre solo en este equipo -nunca debe publicarse asi en un sitio real-. Si
 * este proyecto se despliega alguna vez, esta llamada debe moverse detras de
 * un servidor (p. ej. una Cloud Function) que guarde la clave del lado del
 * servidor, para que el navegador nunca la vea.
 *
 * ADR-16 sigue vigente: el motor determinista (src/assistant/) responde
 * primero y es gratis; esto es un respaldo opcional, no un reemplazo.
 */

const MODELO = (typeof window !== 'undefined' && window.__GEMINI_MODEL__) || 'gemini-flash-lite-latest';

/**
 * Lo que cada rol puede ver y hacer en CooperaLote, en una frase. Es la misma
 * frontera que ya aplica el motor determinista por `spaces` en lexicon.js -a
 * Gemini no se le puede retirar un permiso con codigo (no ejecuta acciones,
 * solo conversa), pero se le prohibe explicitamente hablar de lo que no le
 * corresponde al rol activo, para que no termine enseñandole a un productor
 * como hacer algo que es de organizacion o comercial.
 */
const TAREAS_POR_ROL = {
  productor: 'registrar sus propias cosechas, preparar y revisar sus propias entregas, y consultar su saldo propio',
  organizacion:
    'el padrón de productores, recibir entregas en báscula, lotes, trazabilidad e inventario de la cooperativa',
  comercial: 'clientes, pedidos, despachos y cobros del área comercial',
  gestion: 'equipo, roles y permisos de la organización',
  acceso: 'cómo iniciar sesión, recuperar acceso o crear un espacio de trabajo',
  publico: 'la consulta pública de un lote por su código QR'
};

function construirInstruccion(rol) {
  const alcance = TAREAS_POR_ROL[rol] || null;
  const limite = alcance
    ? `La cuenta que te escribe tiene el rol "${rol}" y SOLO puede ver y hacer esto en el sistema: ${alcance}. ` +
      'Si preguntan por algo de otro rol (por ejemplo, un productor preguntando por ventas, o alguien de ventas ' +
      'preguntando por báscula o inventario), dile con claridad que esa función no está en su cuenta y que debe ' +
      'pedirle a la persona responsable de ese espacio que lo haga, sin explicarle los pasos de esa otra pantalla.'
    : 'No conoces con certeza qué rol tiene la cuenta que te escribe: no expliques pasos de ninguna pantalla ' +
      'específica, solo orienta en términos generales y sugiere iniciar sesión.';

  return (
    'Eres Beely, el asistente del sistema CooperaLote de trazabilidad apícola. ' +
    'Responde en español, en un máximo de 3 frases. No afirmes que el sistema certifica la miel, ' +
    'no prometas pagos ni resultados, y no inventes datos que no te dieron en el contexto. ' +
    'Si no sabes algo con el contexto disponible, dilo con honestidad en vez de inventar. ' +
    limite
  );
}

/**
 * Pide una respuesta generativa de respaldo cuando el motor determinista no
 * reconocio ninguna intencion.
 *
 * @param {string} mensaje  Lo que escribio la persona.
 * @param {Object} [opciones]
 * @param {string} [opciones.rol] Rol/espacio activo de quien pregunta
 *                                (productor, organizacion, comercial, gestion,
 *                                acceso, publico). Limita de que puede hablar
 *                                Gemini -la misma frontera que ya aplica el
 *                                motor determinista por rol-.
 * @param {string} [opciones.contexto] Resumen breve del estado actual (ver context.js).
 */
export async function preguntarGemini(mensaje, { rol = '', contexto = '' } = {}) {
  const texto = String(mensaje || '').trim();
  if (!texto) {
    return { ok: false, mensaje: 'Escribe tu pregunta antes de enviarla.' };
  }

  const clave = typeof window !== 'undefined' ? window.__GEMINI_API_KEY__ : null;
  if (!clave) {
    return {
      ok: false,
      mensaje: 'Falta la clave de Gemini. Agrega GEMINI_API_KEY en tu .env y vuelve a cargar la página.'
    };
  }

  const base = construirInstruccion(rol);
  const instruccion = contexto ? `${base}\n\nContexto del sistema:\n${contexto}` : base;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent?key=${clave}`;

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruccion }] },
        contents: [{ role: 'user', parts: [{ text: texto.slice(0, 1000) }] }],
        generationConfig: { maxOutputTokens: 300, temperature: 0.4 }
      })
    });
  } catch {
    return { ok: false, mensaje: 'No se pudo contactar a Gemini. Verifica tu conexión.' };
  }

  if (!respuesta.ok) {
    return { ok: false, mensaje: 'Gemini no pudo responder en este momento.' };
  }

  const datos = await respuesta.json();
  const generado = datos?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!generado) {
    return { ok: false, mensaje: 'Gemini no devolvió una respuesta utilizable.' };
  }

  return { ok: true, texto: generado };
}
