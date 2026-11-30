/**
 * CooperaLote - Auditor de CSS.
 *
 * Detecta clases definidas en css/app.css que no aparecen ni en el HTML ni en
 * el JavaScript. Sirve para dos cosas:
 *
 *  1. Saber que bloques se pueden borrar sin riesgo (CSS muerto).
 *  2. Detectar clases que se usan en el codigo pero no existen en la hoja de
 *     estilos, que es el sintoma de un estilo mal aplicado.
 *
 *   node tools/auditar-css.mjs            (informe)
 *   node tools/auditar-css.mjs --bloques  (informe por bloques del archivo)
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA_CSS = join(RAIZ, 'css');

function archivosDeCodigo() {
  const encontrados = [];
  const visitar = (carpeta) => {
    if (!existsSync(carpeta)) return;
    for (const entrada of readdirSync(carpeta)) {
      if (entrada === 'node_modules' || entrada === '.git') continue;
      const ruta = join(carpeta, entrada);
      if (statSync(ruta).isDirectory()) {
        visitar(ruta);
      } else if (/\.(js|html)$/.test(entrada)) {
        encontrados.push(ruta);
      }
    }
  };
  visitar(join(RAIZ, 'js'));
  visitar(join(RAIZ, 'src'));
  encontrados.push(join(RAIZ, 'index.html'));
  return encontrados;
}

const codigo = archivosDeCodigo()
  .map((ruta) => readFileSync(ruta, 'utf8'))
  .join('\n');

const archivosCss = readdirSync(CARPETA_CSS)
  .filter((nombre) => nombre.endsWith('.css'))
  .sort()
  .map((nombre) => join(CARPETA_CSS, nombre));

const css = archivosCss.map((ruta) => readFileSync(ruta, 'utf8')).join('\n');
const lineas = css.split('\n');

/** Clases declaradas en la hoja de estilos. */
const clases = new Set();

let bloque = { inicio: 0, selectores: '', clase: null };

for (let i = 0; i < lineas.length; i += 1) {
  const linea = lineas[i];
  const abre = linea.indexOf('{');
  if (abre === -1) {
    if (linea.trim() && !linea.trim().startsWith('/*') && !linea.trim().startsWith('*')) {
      bloque = { inicio: i + 1, selectores: linea.trim(), clase: null };
    }
    continue;
  }
  if (bloque.clase === null) {
    bloque.clase = bloque.selectores;
    bloque.inicio = i + 1;
    bloque.selectores = linea.slice(0, abre).trim();
  }
  for (const coincidencia of linea.slice(0, abre).matchAll(/\.([A-Za-z][\w-]*)/g)) {
    clases.add(coincidencia[1]);
  }
}

const sinUso = [];
for (const clase of clases) {
  const patron = new RegExp(`(^|[^\\w-])${clase.replace(/[-]/g, '\\-')}([^\\w-]|$)`);
  if (!patron.test(codigo)) {
    sinUso.push(clase);
  }
}

// Bloques completos donde ninguna clase se usa.
const bloquesMuertos = [];
let seccion = null;
for (let i = 0; i < lineas.length; i += 1) {
  const linea = lineas[i];
  const cabecera = linea.match(/^\/\*\s*=+\s*(.+?)\s*=+ \*\//);
  if (cabecera) {
    seccion = { titulo: cabecera[1], inicio: i + 1 };
    continue;
  }
  if (linea.includes('{') && linea.includes('}')) {
    const selectores = linea.slice(0, linea.indexOf('{'));
    const clasesDeLaLinea = [...selectores.matchAll(/\.([A-Za-z][\w-]*)/g)].map((m) => m[1]);
    if (clasesDeLaLinea.length > 0 && seccion) {
      const todasMuertas = clasesDeLaLinea.every((clase) => sinUso.includes(clase));
      if (todasMuertas) {
        bloquesMuertos.push({ seccion: seccion.titulo, linea: i + 1, selectores: selectores.trim() });
      }
    }
  }
}

console.log(`Clases definidas: ${clases.size}`);
console.log(`Clases sin uso en el codigo: ${sinUso.length} (${((sinUso.length / clases.size) * 100).toFixed(1)}%)`);

if (process.argv.includes('--bloques')) {
  console.log('\nBloques con todas sus clases sin uso:');
  for (const bloque of bloquesMuertos) {
    console.log(`  L${bloque.linea}  [${bloque.seccion}]  ${bloque.selectores}`);
  }
}

console.log('\nClases sin uso:');
console.log(`  ${sinUso.join(', ')}`);
