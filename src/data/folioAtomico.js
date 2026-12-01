/**
 * CooperaLote - Reserva atomica de numero de folio.
 *
 * Bug que corrige: domain/folio.js calcula el siguiente numero leyendo
 * estado.counters[tipo] de la copia local en memoria y lo escribe de vuelta
 * con un set() normal (ver firebaseStateAdapter.js). Eso es seguro con un
 * solo navegador, pero con el inventario compartido en vivo entre cuentas
 * (organizacion y comercial, por ejemplo) dos personas pueden leer el mismo
 * contador casi al mismo tiempo y terminar usando el mismo folio para dos
 * registros distintos -el ultimo set() en llegar gana, pero ambos folios ya
 * se imprimieron en pantalla iguales.
 *
 * Esta funcion reserva el numero con una transaccion atomica de Firebase
 * Realtime Database (runTransaction): el servidor, no el navegador, decide
 * quien se queda con cada numero, aunque lleguen dos peticiones en el mismo
 * instante. Si no hay Firebase disponible (pruebas, prototipo sin backend)
 * devuelve null y domain/folio.js cae de vuelta al contador local de siempre
 * -no hay conteo concurrente real que proteger sin un backend.
 */

async function cargarRuntimeTransaccion() {
  const { cargarApp } = await import('./firebaseApp.js');
  const app = await cargarApp();
  const { getDatabase, ref, runTransaction } = await import(
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js'
  );
  return { db: getDatabase(app), ref, runTransaction };
}

function tieneFirebaseActivo() {
  return typeof window !== 'undefined' && !!window.__FIREBASE_CONFIG__;
}

/**
 * Reserva y devuelve el siguiente numero (entero) para ese tipo de folio, o
 * null si no se pudo reservar de forma atomica (sin Firebase configurado, o
 * la transaccion fallo) -el llamador debe caer al contador local en ese caso.
 */
export async function reservarFolioAtomico(tipo) {
  if (!tieneFirebaseActivo()) return null;

  try {
    const { db, ref, runTransaction } = await cargarRuntimeTransaccion();
    const contadorRef = ref(db, `espacios/mayab/estado/counters/${tipo}`);

    const resultado = await runTransaction(contadorRef, (actual) => {
      const numero = Math.max(1, Math.floor(Number(actual) || 1));
      return numero + 1;
    });

    if (!resultado.committed) return null;
    const siguienteValor = Number(resultado.snapshot.val());
    return Math.max(1, siguienteValor - 1);
  } catch (error) {
    console.warn('No se pudo reservar el folio de forma atomica, se usa el contador local:', error.message);
    return null;
  }
}

/**
 * Ejecuta `continuar(folioReservado)` con el numero ya reservado.
 *
 * Sin Firebase configurado (pruebas, prototipo sin backend) llama a
 * `continuar` de inmediato y de forma sincrona -ni esta funcion ni el
 * llamador necesitan volverse asincronos cuando no hay nada que esperar,
 * que es justo el contrato que ya daban por hecho submitNuevaCosecha,
 * submitNuevaEntrega, etc. antes de que existiera esta reserva atomica.
 */
export function conFolioReservado(tipo, continuar) {
  if (!tieneFirebaseActivo()) {
    continuar(null);
    return;
  }
  reservarFolioAtomico(tipo).then(continuar);
}
