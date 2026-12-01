/**
 * CooperaLote - Adaptador de persistencia sobre Firebase Realtime Database.
 *
 * Implementa el mismo puerto que localStorageAdapter.js (read/write/remove,
 * sincronos) para que repository.js, domain/* y las pantallas no cambien
 * nada -es la pieza que ADR-15/ADR-04 ya preveian reemplazar cuando
 * existiera un backend real.
 *
 * Realtime Database es asincrono; este adaptador mantiene una copia en
 * memoria que se llena al arrancar y se mantiene al dia con un listener en
 * vivo (onValue), para que read()/write() sigan siendo sincronos para el
 * resto de la aplicacion:
 *  - read()   devuelve la copia en memoria (nunca toca la red).
 *  - write()  actualiza la copia en memoria de inmediato (la pantalla no
 *             espera) y guarda en Firebase en segundo plano.
 *  - Cuando OTRA sesion guarda un cambio, el listener actualiza la copia en
 *    memoria y vuelve a dibujar la pantalla activa: asi es como dos cuentas
 *    (organizacion y comercial, por ejemplo) ven el mismo inventario en vivo.
 *
 * Fuera del navegador (node --test, sin window.__FIREBASE_CONFIG__) este
 * adaptador se comporta como un adaptador de memoria vacio: no intenta
 * tocar la red, para no afectar las pruebas.
 *
 * Limite actual, declarado con honestidad: todo el estado (productor +
 * organizacion) vive en un solo documento compartido, porque el esquema de
 * hoy modela un "productor" a la vez, no un productor por cuenta. El
 * inventario de la organizacion (bodega, lotes, pedidos, padron, bitacora)
 * ya queda real y compartido entre organizacion y comercial; una cuenta de
 * productor en otro dispositivo veria la misma cosecha de ejemplo, no una
 * propia y separada, hasta que el esquema tenga un productor por cuenta.
 *
 * "sesion" es la excepcion: quien inicio sesion en ESTE navegador, con que
 * rol y que espacios tiene vinculados. Eso es por-dispositivo, no inventario
 * de la cooperativa -si viajara dentro del mismo documento compartido, el
 * login de cualquier cuenta en cualquier pestaña reescribiria, via el
 * listener en vivo, el rol y la sesion activa de todas las demas pestañas
 * abiertas (el bug que esta funcion evita). Por eso se guarda aparte, solo en
 * localStorage de este navegador, y se mezcla de vuelta en cada read().
 */

const RUTA_ESTADO = 'espacios/mayab/estado';
const CLAVE_SESION_LOCAL = 'cooperalote_v2_sesion_local';

let cache;
let listoPromise = null;
let serviciosPromise = null;

function leerSesionLocal() {
  try {
    const texto = globalThis.localStorage?.getItem(CLAVE_SESION_LOCAL);
    return texto ? JSON.parse(texto) : null;
  } catch (error) {
    console.warn('No se pudo leer la sesion local:', error.message);
    return null;
  }
}

function escribirSesionLocal(sesion) {
  try {
    if (sesion === undefined) {
      globalThis.localStorage?.removeItem(CLAVE_SESION_LOCAL);
    } else {
      globalThis.localStorage?.setItem(CLAVE_SESION_LOCAL, JSON.stringify(sesion));
    }
  } catch (error) {
    console.warn('No se pudo guardar la sesion local:', error.message);
  }
}

function tieneFirebase() {
  return typeof window !== 'undefined' && !!window.__FIREBASE_CONFIG__;
}

function cargarServiciosDb() {
  if (!serviciosPromise) {
    serviciosPromise = (async () => {
      const { cargarApp } = await import('./firebaseApp.js');
      const app = await cargarApp();
      const { getDatabase, ref, set, remove, onValue } = await import(
        'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js'
      );
      return { db: getDatabase(app), ref, set, remove, onValue };
    })();
  }
  return serviciosPromise;
}

/**
 * Conecta la copia en memoria con Firebase: una sola vez, al arrancar la
 * app (ver main.js), antes del primer getStore(). Si nada la llama -o no
 * hay config de Firebase, como en las pruebas-, read() simplemente no tiene
 * nada que devolver todavia y el repositorio siembra un escenario local,
 * igual que pasaba sin esto.
 */
export function sincronizarEstadoRemoto() {
  if (!tieneFirebase()) return Promise.resolve();

  if (!listoPromise) {
    listoPromise = new Promise((resolve) => {
      let primeraVez = true;
      const terminarPrimeraVez = () => {
        if (primeraVez) {
          primeraVez = false;
          resolve();
        }
      };

      cargarServiciosDb()
        .then((servicios) => {
          const referencia = servicios.ref(servicios.db, RUTA_ESTADO);
          servicios.onValue(
            referencia,
            (instantanea) => {
              cache = instantanea.exists() ? instantanea.val() : null;
              if (primeraVez) {
                terminarPrimeraVez();
              } else if (typeof globalThis.CooperaLote?.renderCurrentScreen === 'function') {
                // Otra sesion (organizacion, comercial...) guardo un cambio:
                // se refleja aqui sin que esta pantalla tuviera que preguntar.
                globalThis.CooperaLote.renderCurrentScreen();
              }
            },
            (error) => {
              console.warn('No se pudo escuchar el estado remoto:', error.message);
              terminarPrimeraVez();
            }
          );
        })
        .catch((error) => {
          console.warn('No se pudo conectar el estado a Firebase:', error.message);
          terminarPrimeraVez();
        });
    });
  }

  return listoPromise;
}

export function createFirebaseStateAdapter() {
  return {
    read() {
      if (!cache) return null;
      return { ...cache, sesion: leerSesionLocal() ?? cache.sesion };
    },

    write(estado) {
      const { sesion, ...compartido } = estado;
      escribirSesionLocal(sesion);
      cache = compartido;
      if (!tieneFirebase()) return;
      cargarServiciosDb()
        .then((servicios) => servicios.set(servicios.ref(servicios.db, RUTA_ESTADO), compartido))
        .catch((error) => console.warn('No se pudo guardar el estado en Firebase:', error.message));
    },

    remove() {
      cache = null;
      escribirSesionLocal(undefined);
      if (!tieneFirebase()) return;
      cargarServiciosDb()
        .then((servicios) => servicios.remove(servicios.ref(servicios.db, RUTA_ESTADO)))
        .catch((error) => console.warn('No se pudo borrar el estado en Firebase:', error.message));
    }
  };
}
