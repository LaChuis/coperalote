/**
 * CooperaLote - Servidor estatico de desarrollo (sin dependencias).
 *
 * Existe por una razon tecnica concreta: los ES modules no se cargan desde file://
 * por la politica de origen del navegador. Mientras el nucleo vivo en scripts
 * clasicos, index.html podia abrirse directo; en cuanto src/ use import/export,
 * hace falta servir por HTTP. XAMPP ya cumple esta funcion en desarrollo, pero
 * este script permite `npm run dev` sin depender de la configuracion del servidor.
 *
 * Tambien lee ".env" (nunca se sube al repo, ver .env.example) y sirve su
 * contenido como "/env-config.js" -el navegador no puede leer un .env
 * directamente, pero si puede cargar un script generado al vuelo-. El config
 * de Firebase para web no es secreto de verdad (viaja al navegador por
 * diseño); esto solo lo saca del codigo fuente versionado.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// resolve() quita la barra final, de modo que la comparacion con ROOT + sep sea exacta.
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
};

const FIREBASE_ENV_KEYS = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_DATABASE_URL',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
];

/**
 * Parser minimo de .env: CLAVE=valor por linea, # como comentario, sin
 * dependencias nuevas. No intenta cubrir comillas ni multilinea: el .env de
 * este proyecto no las necesita.
 */
function parseEnv(contenido) {
  const vars = {};
  for (const linea of contenido.split('\n')) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith('#')) continue;
    const idx = limpia.indexOf('=');
    if (idx === -1) continue;
    const clave = limpia.slice(0, idx).trim();
    const valor = limpia.slice(idx + 1).trim();
    vars[clave] = valor;
  }
  return vars;
}

async function cargarEnv() {
  try {
    const contenido = await readFile(join(ROOT, '.env'), 'utf8');
    return parseEnv(contenido);
  } catch {
    return null;
  }
}

function generarEnvConfigJs(env) {
  if (!env) {
    return (
      "console.error('CooperaLote: falta el archivo .env en la raiz del proyecto " +
      "(copia .env.example a .env y rellena tus credenciales de Firebase).');\n" +
      'window.__FIREBASE_CONFIG__ = null;\n'
    );
  }

  const faltantes = FIREBASE_ENV_KEYS.filter((clave) => !env[clave]);
  if (faltantes.length > 0) {
    return (
      `console.error('CooperaLote: faltan variables en .env: ${faltantes.join(', ')}');\n` +
      'window.__FIREBASE_CONFIG__ = null;\n'
    );
  }

  const config = {
    apiKey: env.FIREBASE_API_KEY,
    authDomain: env.FIREBASE_AUTH_DOMAIN,
    databaseURL: env.FIREBASE_DATABASE_URL,
    projectId: env.FIREBASE_PROJECT_ID,
    storageBucket: env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID,
    appId: env.FIREBASE_APP_ID,
  };

  let salida = `window.__FIREBASE_CONFIG__ = Object.freeze(${JSON.stringify(config, null, 2)});\n`;

  // La clave de Gemini es opcional (el respaldo con IA de Beely se apaga solo
  // si falta, sin romper el resto de la app) y, a diferencia del config de
  // Firebase, SI es secreta de verdad: queda en .env, nunca en el codigo.
  if (env.GEMINI_API_KEY) {
    salida += `window.__GEMINI_API_KEY__ = ${JSON.stringify(env.GEMINI_API_KEY)};\n`;
    if (env.GEMINI_MODEL) {
      salida += `window.__GEMINI_MODEL__ = ${JSON.stringify(env.GEMINI_MODEL)};\n`;
    }
  }

  return salida;
}

async function resolveTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const relative = clean.replace(/^[\\/]+/, '');
  const target = resolve(join(ROOT, relative));

  // Impide salir del raiz del proyecto.
  if (target !== ROOT && !target.startsWith(ROOT + sep)) return null;

  try {
    const info = await stat(target);
    if (info.isDirectory()) return join(target, 'index.html');
    return target;
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0].split('#')[0];

  if (urlPath === '/env-config.js') {
    const env = await cargarEnv();
    res.writeHead(200, {
      'Content-Type': 'text/javascript; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    res.end(generarEnvConfigJs(env));
    return;
  }

  const target = await resolveTarget(req.url || '/');

  if (!target) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404');
    return;
  }

  try {
    const body = await readFile(target);
    res.writeHead(200, {
      'Content-Type': MIME[extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`CooperaLote dev server -> http://localhost:${PORT}/ y http://127.0.0.1:${PORT}/`);
  console.log('Prototipo local con datos sinteticos. Ctrl+C para detener.');
});
