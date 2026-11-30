/**
 * CooperaLote - Recuerdos de interfaz.
 *
 * Son marcas de uso, no estado de negocio: "ya vi la bienvenida", "ya abrí el
 * chat". No van en el store porque `src/data/schema.js` reconstruye el estado
 * y descarta los campos desconocidos, así que meterlos ahí obligaría a tocar
 * el esquema y su versión.
 *
 * Vive aparte y se borra sola con los datos del navegador.
 */

const CLAVE_BIENVENIDA = 'cooperalote_bienvenida_v1';

function almacenamiento() {
  try {
    return globalThis.localStorage || null;
  } catch {
    // Modo privado o almacenamiento bloqueado: se sigue sin recordar.
    return null;
  }
}

/** Indica si la persona ya vio el recorrido de bienvenida. */
export function bienvenidaVista() {
  const store = almacenamiento();
  if (!store) return false;
  try {
    return store.getItem(CLAVE_BIENVENIDA) === '1';
  } catch {
    return false;
  }
}

/** Marca el recorrido de bienvenida como visto. */
export function marcarBienvenidaVista() {
  const store = almacenamiento();
  if (!store) return;
  try {
    store.setItem(CLAVE_BIENVENIDA, '1');
  } catch {
    // Sin almacenamiento disponible: se mostrará de nuevo la próxima vez.
  }
}

/** Claves para recordar si el usuario ya vio el tour guiado por espacio */
const CLAVE_TOUR_PREFIX = 'cooperalote_tour_v1_';

export function tourVisto(espacioId) {
  const store = almacenamiento();
  if (!store || !espacioId) return false;
  try {
    return store.getItem(`${CLAVE_TOUR_PREFIX}${espacioId}`) === '1';
  } catch {
    return false;
  }
}

export function marcarTourVisto(espacioId) {
  const store = almacenamiento();
  if (!store || !espacioId) return;
  try {
    store.setItem(`${CLAVE_TOUR_PREFIX}${espacioId}`, '1');
  } catch {
    // Sin almacenamiento disponible
  }
}

export function olvidarTour(espacioId) {
  const store = almacenamiento();
  if (!store) return;
  try {
    if (espacioId) {
      store.removeItem(`${CLAVE_TOUR_PREFIX}${espacioId}`);
    } else {
      ['P01', 'O01', 'V01'].forEach(k => store.removeItem(`${CLAVE_TOUR_PREFIX}${k}`));
    }
  } catch {
    // Sin almacenamiento disponible
  }
}
