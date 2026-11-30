/**
 * CooperaLote - Auditor del texto de la interfaz.
 *
 * Aplica las mismas reglas que gobiernan al asistente (src/assistant/blacklist.js)
 * al texto que ve la persona usuaria en la aplicacion.
 *
 * El sistema no certifica miel, no ordena pagos, no inventacontacts de soporte
 * y no resuelve solo los conflictos de stock (arquitectura.md, "Limites de
 * responsabilidad"; sistema.md §3 y §6). Si esa prohibicion vale para el
 * asistente, tambien vale para los rótulos de las pantallas.
 *
 *   node tools/auditar-texto.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { findViolations } from '../src/assistant/blacklist.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

const OBJETIVOS = ['src', 'index.html'];

function archivos() {
  const encontrados = [];
  const visitar = (ruta) => {
    const info = statSync(ruta);
    if (info.isDirectory()) {
      for (const entrada of readdirSync(ruta)) {
        if (entrada === 'node_modules' || entrada === '.git') continue;
        visitar(join(ruta, entrada));
      }
    } else if (/\.(js|html)$/.test(ruta)) {
      encontrados.push(ruta);
    }
  };
  for (const objetivo of OBJETIVOS) visitar(join(RAIZ, objetivo));
  return encontrados;
}

/**
 * Se ignoran las lineas que son codigo, no texto: imports, reglas de la
 * blacklist, nombres de funcion y comentarios de implementacion.
 */
function esLineaDeCodigo(linea) {
  const limpio = linea.trim();
  if (limpio.startsWith('import ') || limpio.startsWith('export ')) return true;
  if (limpio.startsWith('//') || limpio.startsWith('*') || limpio.startsWith('/*')) return true;
  if (/^(const|let|var|function|class|if|for|while|return)\b/.test(limpio)) return true;
  // Un marcador de posicion no es una afirmacion: es la plantilla que el
  // navegador rellena. Un correo de ejemplo tampoco es un contacto inventado.
  if (/placeholder=/.test(limpio)) return true;
  return false;
}

/**
 * Rutas que no son texto de interfaz: los datos sinteticos del escenario y el
 * propio motor del asistente.
 */
function esRutaExcluida(rutaRelativa) {
  const normalizada = rutaRelativa.split('\\').join('/');
  return (
    normalizada.startsWith('src/assistant/') ||
    normalizada.startsWith('src/data/') ||
    normalizada.startsWith('src/core/icons.js')
  );
}

const hallazgos = [];

for (const ruta of archivos()) {
  const rutaRelativa = relative(RAIZ, ruta);
  if (esRutaExcluida(rutaRelativa)) continue;

  const lineas = readFileSync(ruta, 'utf8').split('\n');
  for (let i = 0; i < lineas.length; i += 1) {
    const linea = lineas[i];
    if (esLineaDeCodigo(linea)) continue;

    const violaciones = findViolations(linea);
    for (const violacion of violaciones) {
      hallazgos.push({
        archivo: rutaRelativa,
        linea: i + 1,
        regla: violacion.id,
        texto: linea.trim().slice(0, 150)
      });
    }
  }
}

export { hallazgos };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (hallazgos.length === 0) {
    console.log('El texto de la interfaz no rompe ninguna regla.');
    process.exit(0);
  }

  console.log(`El texto de la interfaz rompe ${hallazgos.length} regla(s):\n`);
  for (const hallazgo of hallazgos) {
    console.log(`${hallazgo.archivo}:${hallazgo.linea}  [${hallazgo.regla}]`);
    console.log(`   ${hallazgo.texto}\n`);
  }
  process.exit(1);
}
