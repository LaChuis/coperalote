/**
 * Motor de escenas del asistente.
 *
 * Una escena es la unidad que la interfaz reproduce: { id, pose, encuadre,
 * titulo, texto, pasos, accion }. Aqui solo vive la lógica: qué pose
 * corresponde a cada tono, cómo se encuadra cada pose y cómo se convierte una
 * guía en una secuencia de escenas.
 *
 * Núcleo puro: no toca el DOM, no guarda estado y no hace llamadas de red.
 */

export const CUERPO = 'cuerpo';
export const ROSTRO = 'rostro';

/**
 * Todos los sprites tienen encuadre de busto/cameo (cabeza, hombros y manos/gestos)
 * para ajustarse naturalmente dentro de un marco circular tipo camafeo sin cortes
 * rígidos de cuerpo entero.
 */
export const POSES_POR_ENCUADRE = Object.freeze({
  [CUERPO]: Object.freeze([
    'waving',
    'pointing',
    'teaching',
    'sign',
    'ticket',
    'flying',
    'happy',
    'panic'
  ]),
  [ROSTRO]: Object.freeze([
    'asking',
    'thanks',
    'thumbsup',
    'success',
    'worried',
    'alert',
    'warning',
    'surprised',
    'calm',
    'honey',
    'writing',
    'thinking',
    'inspect',
    'question'
  ])
});

/** La pose que corresponde a cada tono de respuesta. */
export const POSE_POR_TONO = Object.freeze({
  saludo: 'waving',
  accion: 'pointing',
  guia: 'teaching',
  info: 'sign',
  exito: 'thumbsup',
  alerta: 'worried',
  pensar: 'asking',
  agradecimiento: 'thanks'
});

/** Tono que se usa cuando no se reconoce ninguno. */
export const TONO_POR_DEFECTO = 'info';

/**
 * Devuelve la pose de una respuesta. Acepta un tono suelto o una respuesta
 * completa con `tono` y `pose`.
 */
export function poseDe(respuesta) {
  if (!respuesta) return POSE_POR_TONO[TONO_POR_DEFECTO];
  if (typeof respuesta === 'string') {
    return POSE_POR_TONO[respuesta] || POSE_POR_TONO[TONO_POR_DEFECTO];
  }
  if (respuesta.pose) return respuesta.pose;
  return POSE_POR_TONO[respuesta.tono] || POSE_POR_TONO[TONO_POR_DEFECTO];
}

/** Indica si la pose es de cuerpo completo o de primer plano. */
export function encuadreDe(pose) {
  return POSES_POR_ENCUADRE[CUERPO].includes(pose) ? CUERPO : ROSTRO;
}

/** Comprueba que la pose exista en el catálogo de encuadres. */
export function esPoseConocida(pose) {
  return POSES_POR_ENCUADRE[CUERPO].includes(pose) || POSES_POR_ENCUADRE[ROSTRO].includes(pose);
}

/**
 * Convierte una guía en una secuencia de escenas: una por paso, con la
 * advertencia al final. Así el chat y el recorrido cuentan lo mismo.
 *
 * @param {Object} guia  { titulo, pasos, aviso }
 */
export function escenasDeGuia(guia) {
  if (!guia || !Array.isArray(guia.pasos) || guia.pasos.length === 0) return [];

  const escenas = guia.pasos.map((paso, indice) => {
    const pose = indice === 0 ? 'teaching' : 'pointing';
    return {
      id: `${indice + 1}`,
      pose,
      encuadre: encuadreDe(pose),
      titulo: `${guia.titulo} · paso ${indice + 1} de ${guia.pasos.length}`,
      texto: paso,
      pasos: [],
      accion: null
    };
  });

  if (guia.aviso) {
    escenas.push({
      id: 'aviso',
      pose: 'sign',
      encuadre: encuadreDe('sign'),
      titulo: `${guia.titulo} · ten en cuenta`,
      texto: guia.aviso,
      pasos: [],
      accion: null
    });
  }

  return escenas;
}

/**
 * Convierte una respuesta del asistente en la escena que se muestra.
 * Las respuestas con pasos se reproducen como una secuencia; el resto, como
 * una sola escena.
 */
export function escenasDeRespuesta(respuesta) {
  if (!respuesta) return [];

  const pose = poseDe(respuesta);

  if (Array.isArray(respuesta.pasos) && respuesta.pasos.length > 0) {
    const escenas = respuesta.pasos.map((paso, indice) => {
      const posePaso = indice === 0 ? 'teaching' : 'pointing';
      return {
        id: `${indice + 1}`,
        pose: posePaso,
        encuadre: encuadreDe(posePaso),
        titulo: indice === 0 ? respuesta.titulo : '',
        texto: paso,
        pasos: [],
        accion: null
      };
    });

    const cierre = respuesta.texto && respuesta.texto !== respuesta.pasos.join(' ') ? respuesta.texto : '';
    if (cierre) {
      escenas.push({
        id: 'cierre',
        pose,
        encuadre: encuadreDe(pose),
        titulo: '',
        texto: cierre,
        pasos: [],
        accion: respuesta.accion || null
      });
    }
    return escenas;
  }

  return [
    {
      id: 'texto',
      pose,
      encuadre: encuadreDe(pose),
      titulo: respuesta.titulo || '',
      texto: respuesta.texto || '',
      pasos: [],
      accion: respuesta.accion || null
    }
  ];
}
