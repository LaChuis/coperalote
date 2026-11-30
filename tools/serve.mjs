/**
 * CooperaLote - Servidor estatico de desarrollo (sin dependencias).
 *
 * Existe por una razon tecnica concreta: los ES modules no se cargan desde file://
 * por la politica de origen del navegador. Mientras el nucleo vivo en scripts
 * clasicos, index.html podia abrirse directo; en cuanto src/ use import/export,
 * hace falta servir por HTTP. XAMPP ya cumple esta funcion en desarrollo, pero
 * este script permite `npm run dev` sin depender de la configuracion del servidor.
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

server.listen(PORT, () => {
  console.log(`CooperaLote dev server -> http://localhost:${PORT}/ y http://127.0.0.1:${PORT}/`);
  console.log('Prototipo local con datos sinteticos. Ctrl+C para detener.');
});
