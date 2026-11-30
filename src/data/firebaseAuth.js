/**
 * CooperaLote - Acceso con Firebase Authentication y rol real en Realtime Database.
 *
 * Sustituye la verificacion local (accesos.json) por cuentas reales en Firebase.
 * El SDK se carga por URL (CDN de Google), sin paso de compilacion, para
 * mantener la decision de ADR-15 (modulos ES nativos, sin empaquetador).
 *
 * El import es perezoso (import() dinamico dentro de las funciones, nunca en
 * la parte superior del archivo): Node no admite importar URLs https:// de
 * forma estatica, y este modulo tambien se carga en las pruebas (node --test)
 * a traves de acceso.js. Mientras nada llame a validarCredenciales, el modulo
 * se importa sin tocar la red ni fallar en Node.
 *
 * El rol de cada persona vive en Realtime Database, en usuarios/{uid}/rol
 * ("productor" | "organizacion" | "comercial"). Es lo unico que decide que
 * espacio puede ver al entrar -no lo decide la pantalla ni un estado local.
 *
 * Consecuencia nueva: iniciar sesion ahora requiere conexion a internet (la
 * verificacion ocurre en los servidores de Firebase, no en este dispositivo).
 * El resto de la aplicacion (cosechas, entregas, inventario) sigue en
 * localStorage, sin cambios.
 *
 * La configuracion de Firebase ya no esta escrita aqui: viene de ".env" (ver
 * .env.example), que tools/serve.mjs sirve como window.__FIREBASE_CONFIG__ a
 * traves de "env-config.js" (cargado en index.html antes de este modulo).
 * Esto no es por secreto -el config de Firebase para web viaja al navegador
 * por diseno- sino para no dejarlo escrito en el codigo fuente versionado.
 */

let serviciosPromise = null;

function cargarServicios() {
  if (!serviciosPromise) {
    serviciosPromise = (async () => {
      const { cargarApp } = await import('./firebaseApp.js');
      const app = await cargarApp();
      const { getAuth, signInWithEmailAndPassword } = await import(
        'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'
      );
      const { getDatabase, ref, get, update, remove } = await import(
        'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js'
      );
      return { auth: getAuth(app), signInWithEmailAndPassword, db: getDatabase(app), ref, get, update, remove };
    })();
  }
  return serviciosPromise;
}

async function obtenerRol(servicios, uid) {
  try {
    const instantanea = await servicios.get(servicios.ref(servicios.db, `usuarios/${uid}/rol`));
    return instantanea.exists() ? instantanea.val() : null;
  } catch {
    return null;
  }
}

function mensajeDeError(codigo) {
  switch (codigo) {
    case 'auth/invalid-email':
      return 'El correo no tiene un formato válido.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'No pudimos iniciar sesión con esos datos. Verifica tu correo y contraseña.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera un momento antes de volver a intentar.';
    case 'auth/network-request-failed':
      return 'No hay conexión a internet para verificar el acceso.';
    default:
      return 'No se pudo verificar el acceso. Intenta de nuevo.';
  }
}

/**
 * Verifica correo y contrasena contra Firebase Authentication y adjunta el rol
 * real guardado en Realtime Database (null si la cuenta aun no tiene uno).
 */
export async function validarCredenciales(email, password) {
  const correo = String(email || '').trim();
  if (!correo || !password) {
    return { ok: false, mensaje: 'Ingresa tu correo y tu contraseña.' };
  }

  let servicios;
  try {
    servicios = await cargarServicios();
  } catch {
    return { ok: false, mensaje: 'No se pudo cargar el servicio de acceso. Verifica tu conexión.' };
  }

  try {
    const credencial = await servicios.signInWithEmailAndPassword(servicios.auth, correo, password);
    const rol = await obtenerRol(servicios, credencial.user.uid);
    return {
      ok: true,
      usuario: {
        email: credencial.user.email,
        nombre: credencial.user.displayName || credencial.user.email.split('@')[0],
        uid: credencial.user.uid,
        rol
      }
    };
  } catch (error) {
    return { ok: false, mensaje: mensajeDeError(error.code) };
  }
}

function generarCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let sufijo = '';
  for (let i = 0; i < 6; i += 1) sufijo += letras[Math.floor(Math.random() * letras.length)];
  return `INV-${sufijo}`;
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function expiracionDeVigencia(vigencia) {
  if (vigencia === 'semana') return Date.now() + 7 * MS_POR_DIA;
  if (vigencia === 'mes') return Date.now() + 30 * MS_POR_DIA;
  return null; // 'nunca' u otro valor: sin vencimiento
}

/**
 * Genera un codigo de invitacion real y lo guarda en Realtime Database
 * (invitaciones/{codigo}: { organizacion, usada: false, expiraEn }). Lo usa la
 * organizacion para invitar a un productor; validarInvitacion lo consume.
 * vigencia: 'semana' | 'mes' | 'nunca'.
 */
export async function generarInvitacion(organizacion, vigencia = 'mes') {
  let servicios;
  try {
    servicios = await cargarServicios();
  } catch {
    return { ok: false, mensaje: 'No se pudo generar el código. Verifica tu conexión.' };
  }

  const codigo = generarCodigo();
  try {
    await servicios.update(servicios.ref(servicios.db, `invitaciones/${codigo}`), {
      organizacion: organizacion || 'la organización',
      usada: false,
      expiraEn: expiracionDeVigencia(vigencia),
      creadaEn: Date.now()
    });
    return { ok: true, codigo };
  } catch {
    return { ok: false, mensaje: 'No se pudo guardar el código. Intenta de nuevo.' };
  }
}

/**
 * Lista las invitaciones guardadas para una organizacion, con su estado
 * (disponible, usada, vencida) para que se puedan administrar y eliminar.
 */
export async function listarInvitaciones(organizacion) {
  let servicios;
  try {
    servicios = await cargarServicios();
  } catch {
    return { ok: false, mensaje: 'No se pudo cargar la lista. Verifica tu conexión.' };
  }

  try {
    const instantanea = await servicios.get(servicios.ref(servicios.db, 'invitaciones'));
    const todas = instantanea.exists() ? instantanea.val() : {};
    const ahora = Date.now();

    const invitaciones = Object.entries(todas)
      .filter(([, datos]) => (datos?.organizacion || '') === organizacion)
      .map(([codigo, datos]) => ({
        codigo,
        usada: !!datos.usada,
        vencida: !datos.usada && !!datos.expiraEn && ahora > datos.expiraEn,
        expiraTexto: datos.expiraEn
          ? new Date(datos.expiraEn).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
          : 'Nunca',
        creadaEn: datos.creadaEn || 0
      }))
      .sort((a, b) => b.creadaEn - a.creadaEn);

    return { ok: true, invitaciones };
  } catch {
    return { ok: false, mensaje: 'No se pudo cargar la lista. Intenta de nuevo.' };
  }
}

/**
 * Elimina un codigo de invitacion (usado, vencido o simplemente ya no
 * deseado) de Realtime Database.
 */
export async function eliminarInvitacion(codigo) {
  let servicios;
  try {
    servicios = await cargarServicios();
  } catch {
    return { ok: false, mensaje: 'No se pudo eliminar el código. Verifica tu conexión.' };
  }

  try {
    await servicios.remove(servicios.ref(servicios.db, `invitaciones/${codigo}`));
    return { ok: true };
  } catch {
    return { ok: false, mensaje: 'No se pudo eliminar el código. Intenta de nuevo.' };
  }
}

/**
 * Verifica un codigo de invitacion real contra Realtime Database
 * (invitaciones/{codigo}: { organizacion, usada }). Nunca concede acceso a
 * pantallas de organizacion/comercial -solo informa a que organizacion queda
 * vinculado el productor para sus entregas- y marca el codigo como usado para
 * que no se pueda reutilizar.
 */
export async function validarInvitacion(codigo) {
  const codigoLimpio = String(codigo || '').trim();
  if (!codigoLimpio) {
    return { ok: false, mensaje: 'Ingresa el código de invitación.' };
  }

  let servicios;
  try {
    servicios = await cargarServicios();
  } catch {
    return { ok: false, mensaje: 'No se pudo verificar el código. Verifica tu conexión.' };
  }

  try {
    const referencia = servicios.ref(servicios.db, `invitaciones/${codigoLimpio}`);
    const instantanea = await servicios.get(referencia);
    if (!instantanea.exists()) {
      return { ok: false, mensaje: 'Código de invitación inválido. Verifica con el responsable de la organización.' };
    }

    const datos = instantanea.val();
    if (datos.usada) {
      return { ok: false, mensaje: 'Este código de invitación ya fue utilizado.' };
    }
    if (datos.expiraEn && Date.now() > datos.expiraEn) {
      return { ok: false, mensaje: 'Este código de invitación ya expiró. Pide uno nuevo a la organización.' };
    }

    await servicios.update(referencia, { usada: true });
    return { ok: true, organizacion: datos.organizacion || 'la organización' };
  } catch {
    return { ok: false, mensaje: 'No se pudo verificar el código. Intenta de nuevo.' };
  }
}
