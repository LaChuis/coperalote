/**
 * CooperaLote - Instancia unica de la app de Firebase.
 *
 * firebaseAuth.js y gemini.js necesitan la misma app (Firebase no permite
 * llamar initializeApp() dos veces para la app por defecto). Este modulo es
 * el unico que la crea; los demas la piden aqui.
 *
 * Import perezoso por la misma razon que en firebaseAuth.js: Node no admite
 * import() estatico de una URL https:// y este modulo tambien se carga bajo
 * node --test.
 */

let appPromise = null;

export function cargarApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const firebaseConfig = typeof window !== 'undefined' ? window.__FIREBASE_CONFIG__ : null;
      if (!firebaseConfig) {
        throw new Error(
          'Falta la configuración de Firebase. Copia .env.example a .env, rellena tus credenciales y vuelve a cargar la página.'
        );
      }
      const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      return initializeApp(firebaseConfig);
    })();
  }
  return appPromise;
}
