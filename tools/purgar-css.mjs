/**
 * CooperaLote - Purificador de CSS.
 *
 * Borra de css/app.css las reglas cuyas clases no aparecen en ningun archivo de
 * codigo. Solo elimina una regla cuando TODAS sus clases estan sin uso, de modo
 * que una regla compartida nunca se pierde.
 *
 * Conserva: comentarios, :root, los selectores de elemento, los at-rules sin
 * clases (keyframes, font-face) y los bloques @media que siguen teniendo reglas.
 *
 *   node tools/purgar-css.mjs            (simula)
 *   node tools/purgar-css.mjs --escribir (aplica)
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const CSS = join(RAIZ, 'css', 'app.css');
const ESCRIBIR = process.argv.includes('--escribir');

function archivosDeCodigo() {
  const encontrados = [];
  const visitar = (carpeta) => {
    for (const entrada of readdirSync(carpeta)) {
      if (entrada === 'node_modules' || entrada === '.git') continue;
      const ruta = join(carpeta, entrada);
      if (statSync(ruta).isDirectory()) visitar(ruta);
      else if (/\.(js|html)$/.test(entrada)) encontrados.push(ruta);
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

const css = readFileSync(CSS, 'utf8');

function clasesDe(selector) {
  return [...selector.matchAll(/\.([A-Za-z][\w-]*)/g)].map((m) => m[1]);
}

function claseSinUso(clase) {
  const patron = new RegExp(`(^|[^\\w-])${clase.replace(/[-]/g, '\\-')}([^\\w-]|$)`);
  return !patron.test(codigo);
}

/**
 * Recorre el contenido y devuelve las reglas eliminables.
 * Devuelve una lista de { inicio, fin } con indices en el texto original.
 */
function analizar(contenido) {
  const aEliminar = [];
  let i = 0;

  while (i < contenido.length) {
    // Comentario: se conserva tal cual.
    if (contenido.startsWith('/*', i)) {
      const fin = contenido.indexOf('*/', i);
      i = fin === -1 ? contenido.length : fin + 2;
      continue;
    }

    const llave = contenido.indexOf('{', i);
    if (llave === -1) break;

    const selector = contenido.slice(i, llave).trim();

    // Hallar el cierre correspondiente.
    let profundidad = 1;
    let j = llave + 1;
    while (j < contenido.length && profundidad > 0) {
      if (contenido.startsWith('/*', j)) {
        const finComentario = contenido.indexOf('*/', j);
        j = finComentario === -1 ? contenido.length : finComentario + 2;
        continue;
      }
      if (contenido[j] === '{') profundidad += 1;
      if (contenido[j] === '}') profundidad -= 1;
      j += 1;
    }

    const cuerpo = contenido.slice(llave + 1, j - 1);

    if (selector.startsWith('@')) {
      if (selector.startsWith('@media') || selector.startsWith('@supports')) {
        const internas = analizar(cuerpo);
        if (internas.length > 0) {
          let nuevo = cuerpo;
          for (const rango of internas.reverse()) {
            nuevo = nuevo.slice(0, rango.inicio) + nuevo.slice(rango.fin);
          }
          if (nuevo.trim().length === 0) {
            aEliminar.push({ inicio: i, fin: j });
          } else {
            aEliminar.push({ inicio: i, fin: j });
            // Se reconstruye el bloque con su cuerpo depurado.
            const reconstruido = `${selector} {${nuevo}}\n`;
            aEliminar[aEliminar.length - 1].reemplazo = reconstruido;
          }
        }
      }
      i = j;
      continue;
    }

    const clases = clasesDe(selector);
    if (clases.length > 0 && clases.every(claseSinUso)) {
      aEliminar.push({ inicio: i, fin: j });
    }

    i = j;
  }

  return aEliminar;
}

const aEliminar = analizar(css);
let resultado = css;

for (const rango of aEliminar.reverse()) {
  if (rango.reemplazo !== undefined) {
    resultado = resultado.slice(0, rango.inicio) + rango.reemplazo + resultado.slice(rango.fin);
  } else {
    resultado = resultado.slice(0, rango.inicio) + resultado.slice(rango.fin);
  }
}

const antes = css.split('\n').length;
const despues = resultado.split('\n').length;

console.log(`${ESCRIBIR ? 'Aplicado' : 'Simulado'}: ${aEliminar.length} reglas eliminadas.`);
console.log(`Lineas: ${antes} -> ${despues} (${antes - despues} menos)`);

if (ESCRIBIR) {
  writeFileSync(CSS, resultado, 'utf8');
}
