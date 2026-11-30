/**
 * Construcción de respuestas.
 *
 * Cada respuesta devuelve texto breve, una acción opcional a la que se puede
 * ir con un toque, y botones de sugerencia. Todo el texto pasa por la lista
 * negra antes de entregarse.
 */

import { GUIDES, CONCEPTS, SCREEN_CHIPS, OPENING_CHIPS } from './corpus.js';
import { formatWeight } from './context.js';
import { poseDe } from './escenas.js';

/** Respuesta vacía, con la forma que espera la interfaz. */
function emptyResponse(id, texto, extra = {}) {
  const respuesta = {
    id,
    titulo: '',
    texto,
    pasos: [],
    chips: [],
    accion: null,
    tono: 'info',
    escalable: false,
    ...extra
  };
  respuesta.pose = poseDe(respuesta);
  return respuesta;
}

function money(value) {
  const amount = Number.parseFloat(value);
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toFixed(2)} MXN`;
}

/** Tarjetas de sugerencia para la pantalla activa. */
function chipsForScreen(screen) {
  const chips = SCREEN_CHIPS[screen] || [];
  return chips.map((label) => ({ label, texto: label }));
}

/** Botones que ofrecen pasar a una persona. */
const SCALE_CHIP = { label: 'Preguntar a una persona', texto: 'Necesito hablar con una persona' };

/**
 * Indica si la persona puede abrir esa pantalla.
 * Cuando el contexto no trae la lista de pantallas permitidas, se permite.
 */
export function puedeAbrir(context, screen) {
  if (!screen) return false;
  const permitidas = context ? context.pantallasPermitidas : null;
  if (!permitidas) return true;
  return permitidas.includes(screen);
}

/** Acción de navegación solo si la persona tiene permiso para esa pantalla. */
function accionSi(context, screen, label) {
  if (!puedeAbrir(context, screen)) return null;
  return { tipo: 'navigate', screen, label };
}

/** Respuesta para una acción que la persona no tiene permitida. */
function respuestaSinPermiso(definition, context) {
  return emptyResponse(
    definition.id,
    'Esa parte necesita un permiso que tu espacio todavía no te da. Pídele a la persona responsable del espacio que te lo habilite.',
    {
      titulo: 'Necesitas un permiso',
      chips: chipsForScreen(context.pantalla).concat([SCALE_CHIP]),
      accion: null,
      tono: 'alerta'
    }
  );
}

/**
 * Arma la respuesta a partir de la intención detectada y del contexto.
 *
 * @param {Object} intent   Resultado de `matchIntent`.
 * @param {Object} context  Resultado de `buildContext`.
 */
export function respond(intent, context) {
  if (!intent || !context) return emptyResponse('vacio', 'No tengo contexto para responder.');

  const journey = context.journey;
  const screen = context.pantalla;
  const nextStep = journey && journey.siguiente ? journey.siguiente : null;

  switch (intent.id) {
    case 'vacio':
      return emptyResponse('vacio', 'Escribe lo que necesitas y te oriento paso a paso.', {
        chips: chipsForScreen(screen).slice(0, 3)
      });

    case 'saludo': {
      const saludo = context.nombre ? `Hola, ${context.nombre}.` : 'Hola.';
      const texto = nextStep
        ? `${saludo} Tu siguiente paso es ${journey.titulo.toLowerCase()}.`
        : `${saludo} Dime en qué te ayudo.`;
      return emptyResponse('saludo', texto, {
        titulo: 'Beely',
        chips: chipsForScreen(screen).slice(0, 3),
        accion: nextStep ? accionSi(context, nextStep.screen, nextStep.label) : null,
        tono: 'saludo'
      });
    }

    case 'ayuda_general': {
      const texto = [
        'Puedo orientarte en:',
        '· registrar tu cosecha y preparar la entrega',
        '· recibir en báscula, formar lotes y revisar diferencias',
        '· levantar pedidos, despachar y registrar cobros',
        '· subir evidencia, compartir el lote y exportar reportes',
        '· explicarte conceptos como disponible, comprometido o provisional'
      ].join('\n');
      return emptyResponse('ayuda_general', texto, {
        titulo: 'Qué puedo hacer',
        chips: chipsForScreen(screen).slice(0, 4),
        accion: nextStep ? accionSi(context, nextStep.screen, nextStep.label) : null
      });
    }

    case 'sin_match': {
      const texto = nextStep
        ? `No encontré exactamente eso. Por ahora puedo:${journey.titulo.toLowerCase()}, o puedes escribirlo de otra forma.`
        : 'No encontré exactamente eso. Puedes preguntarme por saldos, entregas, lotes, pedidos o cobros.';
      return emptyResponse('sin_match', texto, {
        titulo: 'No reconocí la pregunta',
        chips: chipsForScreen(screen).slice(0, 3).concat([SCALE_CHIP]),
        accion: nextStep ? accionSi(context, nextStep.screen, nextStep.label) : null,
        tono: 'alerta'
      });
    }

    case 'saldo_propio': {
      const propio = context.saldos.propio;
      const enRevision = context.saldos.enRevision;
      const texto =
        enRevision > 0
          ? `Tienes ${formatWeight(propio)} disponibles en tus tambos y ${formatWeight(enRevision)} en revisión.`
          : `Tienes ${formatWeight(propio)} disponibles en tus tambos.`;
      return emptyResponse('saldo_propio', texto, {
        titulo: 'Tu producción',
        chips: chipsForScreen(screen),
        accion: accionSi(context, 'P01', 'Ver mi resumen')
      });
    }

    case 'saldo_bodega': {
      const { bodega, comprometido, disponible } = context.saldos;
      const texto = `En bodega hay ${formatWeight(bodega)}. Comprometidos ${formatWeight(
        comprometido
      )}. Disponibles para vender ${formatWeight(disponible)}.`;
      return emptyResponse('saldo_bodega', texto, {
        titulo: 'Inventario',
        chips: chipsForScreen(screen),
        accion: accionSi(context, 'O05', 'Ver el inventario')
      });
    }

    case 'estado_entrega': {
      const entregas = context.conteos.entregas;
      if (entregas === 0) {
        return emptyResponse('estado_entrega', 'Todavía no has enviado ninguna entrega.', {
          titulo: 'Mis entregas',
          chips: chipsForScreen(screen),
          accion: accionSi(context, 'P03', 'Preparar mi entrega')
        });
      }
      const texto =
        'En "Mis entregas" ves el estado de cada una. Enviada significa que remitaste el registro; Recibida, que ya la aceptaron; Con diferencia, que hay un peso que alguien tiene que revisar.';
      return emptyResponse('estado_entrega', texto, {
        titulo: 'Mis entregas',
        chips: chipsForScreen(screen),
        accion: accionSi(context, 'P03', 'Ver mis entregas')
      });
    }

    case 'pendientes': {
      const pendientes = context.pendientes;
      if (pendientes.length === 0) {
        return emptyResponse('pendientes', 'No tienes nada pendiente de revisar.', {
          titulo: 'Pendientes',
          chips: chipsForScreen(screen),
          accion: accionSi(context, 'C02', 'Abrir la cola de pendientes')
        });
      }
      const lista = pendientes
        .slice(0, 4)
        .map((item) => `· ${item.tipo}: ${item.detalle}`)
        .join('\n');
      const texto = `Tienes ${pendientes.length} cosa(s) por revisar:\n${lista}`;
      return emptyResponse('pendientes', texto, {
        titulo: 'Pendientes',
        chips: chipsForScreen(screen),
        accion: accionSi(context, 'C02', 'Revisar pendientes'),
        tono: 'alerta'
      });
    }

    case 'conflicto': {
      const texto =
        'Una diferencia no se resuelve sola. En la cola de pendientes ves tu captura frente a la información actual, y decides si editas o cancelas. Prefiero que lo revise una persona del equipo.';
      return emptyResponse('conflicto', texto, {
        titulo: 'Diferencias por revisar',
        chips: chipsForScreen(screen).concat([SCALE_CHIP]),
        accion: accionSi(context, 'C02', 'Revisar la diferencia'),
        tono: 'alerta'
      });
    }

    case 'sin_conexion': {
      const texto =
        'Sin conexión puedes seguir capturando: lo que registres se guarda en este dispositivo y queda como pendiente. Hasta que lo confirmes en la cola, no suma a tus saldos ni cambia el inventario.';
      return emptyResponse('sin_conexion', texto, {
        titulo: 'Trabajar sin conexión',
        chips: chipsForScreen(screen),
        accion: accionSi(context, 'C02', 'Ver la cola de pendientes')
      });
    }

    case 'escalar': {
      const guide = GUIDES.escalar;
      return emptyResponse('escalar', `${guide.titulo}. ${guide.pasos.join(' ')} ${guide.aviso}`, {
        titulo: guide.titulo,
        pasos: guide.pasos,
        chips: [SCALE_CHIP],
        accion: { tipo: 'escalar', screen: 'C02', label: 'Enviar al responsable del espacio' },
        escalable: true,
        tono: 'accion'
      });
    }

    default:
      break;
  }

  const definition = intent.definition;
  if (!definition) {
    return emptyResponse('sin_match', 'No encontré una respuesta para eso.', {
      chips: OPENING_CHIPS.map((label) => ({ label, texto: label }))
    });
  }

  if (definition.screen && !puedeAbrir(context, definition.screen)) {
    return respuestaSinPermiso(definition, context);
  }

  if (definition.corpusKey && CONCEPTS[definition.corpusKey]) {
    const concept = CONCEPTS[definition.corpusKey];
    return emptyResponse(definition.id, concept.texto, {
      titulo: concept.titulo,
      chips: chipsForScreen(screen),
      accion: definition.screen
        ? { tipo: 'navigate', screen: definition.screen, label: 'Abrir la pantalla' }
        : null
    });
  }

  if (definition.corpusKey && GUIDES[definition.corpusKey]) {
    const guide = GUIDES[definition.corpusKey];
    const texto = `${guide.pasos.join(' ')} ${guide.aviso}`;
    return emptyResponse(definition.id, texto, {
      titulo: guide.titulo,
      pasos: guide.pasos,
      chips: chipsForScreen(screen),
      accion: definition.screen
        ? { tipo: 'navigate', screen: definition.screen, label: guide.titulo }
        : null,
      tono: 'accion'
    });
  }

  return emptyResponse(definition.id, 'Puedo ayudarte con eso desde la pantalla correspondiente.', {
    titulo: '',
    chips: chipsForScreen(screen),
    accion: definition.screen
      ? { tipo: 'navigate', screen: definition.screen, label: 'Abrir la pantalla' }
      : null
  });
}

/** Texto de apertura del chat: dónde está la persona y qué sigue. */
export function buildOpening(context) {
  const journey = context.journey;
  const nextStep = journey && journey.siguiente ? journey.siguiente : null;
  const titulo = context.nombre ? `Hola, ${context.nombre}` : 'Hola, soy Beely';
  const texto = nextStep
    ? `${journey.titulo}. Te llevo ahí con un toque, o pregúntame lo que necesites.`
    : 'Pregúntame lo que necesites, en tus propias palabras.';

  return {
    id: 'apertura',
    titulo,
    texto,
    pasos: [],
    chips: chipsForScreen(context.pantalla).slice(0, 3),
    accion: nextStep ? accionSi(context, nextStep.screen, nextStep.label) : null,
    tono: 'accion',
    escalable: false
  };
}

/** Formatea un importe en pesos mexicanos. */
export { money };
