/**
 * CooperaLote - Migracion de los scripts clasicos a modulos ES.
 *
 * Transforma los archivos de js/screens/ (scripts clasicos que publican en
 * window.CooperaLote) en modulos ES con exportaciones nombradas.
 *
 * La transformacion es mecanica y se verifica con la suite de pruebas y el
 * recorrido completo en navegador. Se conserva la herramienta porque documenta
 * como se hizo y permite repetirla.
 *
 *   node tools/migrar-modulos.mjs            (simula)
 *   node tools/migrar-modulos.mjs --escribir (aplica)
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ESCRIBIR = process.argv.includes('--escribir');

const ARCHIVOS = [
  ['js/screens/auth.js', 'src/screens/acceso.js'],
  ['js/screens/productor.js', 'src/screens/productor.js'],
  ['js/screens/acopio.js', 'src/screens/organizacion.js'],
  ['js/screens/comercial.js', 'src/screens/comercial.js'],
  ['js/screens/trazabilidad.js', 'src/screens/trazabilidad.js'],
  ['js/screens/gestion.js', 'src/screens/gestion.js']
];

const ALIAS = {
  getStore: "import { getStore } from '../data/estado.js';",
  saveStore: "import { saveStore } from '../data/estado.js';",
  generateFolio: "import { generateFolio } from '../data/estado.js';",
  escapeHtml: "import { escapeHtml } from '../core/html.js';",
  ICONS: "import { ICONS } from '../core/icons.js';"
};

function transformar(origen) {
  // Se normalizan los finales de linea: algunos archivos del nucleo legado usan
  // CRLF y los patrones no los reconocen.
  const lineas = readFileSync(join(RAIZ, origen), 'utf8').split('\n').map((linea) => linea.replace(/\r$/, ''));
  const salida = [];
  const usados = new Set();

  // Primera pasada: que funciones se publicaban en el global. Las publicaciones
  // pueden ir despues de la declaracion, asi que se recogen antes de transformar.
  const helperPublicos = new Set();
  for (const linea of lineas) {
    const publicacion = linea.match(/^\s*CooperaLote\.(\w+) = \1;$/);
    if (publicacion) helperPublicos.add(publicacion[1]);
  }

  for (const linea of lineas) {
    // 1. Envoltorio IIFE.
    if (/^\s*\(function \(root\) \{/.test(linea)) continue;
    if (/^\s*'use strict';$/.test(linea)) continue;
    if (/const CooperaLote = root\.CooperaLote = root\.CooperaLote \|\| \{\};/.test(linea)) continue;
    if (/CooperaLote\.SCREEN_RENDERERS = CooperaLote\.SCREEN_RENDERERS \|\| \{\};/.test(linea)) continue;
    if (/^\s*\}\)\(typeof window !== 'undefined' \? window : globalThis\);$/.test(linea)) continue;

    // 2. Aliases: se convierten en importaciones.
    const alias = linea.match(/^\s*const (getStore|saveStore|generateFolio|escapeHtml|ICONS) = /);
    if (alias && ALIAS[alias[1]]) {
      usados.add(alias[1]);
      continue;
    }

    // 3. Asignaciones al global: se eliminan (la funcion se exporta).
    const publicacion = linea.match(/^\s*CooperaLote\.(\w+) = \1;$/);
    if (publicacion) {
      helperPublicos.add(publicacion[1]);
      continue;
    }

    // 4. Renderizadores: pasan a ser exportaciones.
    const renderizador = linea.match(
      /^(\s*)CooperaLote\.SCREEN_RENDERERS\['([A-Za-z0-9]+)'\] = function \(([^)]*)\) \{$/
    );
    if (renderizador) {
      salida.push(`${renderizador[1]}export const render${renderizador[2]} = function (${renderizador[3]}) {`);
      continue;
    }

    // 5. Funciones auxiliares que se publicaban: ahora se exportan.
    const helper = linea.match(/^(\s*)function (\w+)\(/);
    if (helper && helperPublicos.has(helper[2])) {
      salida.push(linea.replace(/^(\s*)function (\w+)\(/, '$1export function $2('));
      continue;
    }

    salida.push(linea);
  }

  // De-indentar dos espacios (el cuerpo estaba dentro del IIFE).
  const desindentado = salida.map((linea) => (linea.startsWith('  ') ? linea.slice(2) : linea));

  const importaciones = ["import { CooperaLote } from '../core/global.js';"];
  for (const [nombre, importacion] of Object.entries(ALIAS)) {
    if (usados.has(nombre)) importaciones.push(importacion);
  }

  const cuerpo = desindentado.join('\n');
  const cabecera = `${importaciones.join('\n')}\n\n`;
  const resultado = cabecera + cuerpo;

  return { resultado, usados: [...usados], helpers: [...helperPublicos] };
}

for (const [origen, destino] of ARCHIVOS) {
  if (!existsSync(join(RAIZ, origen))) {
    console.log(`${destino}: origen ya migrado, se omite.`);
    continue;
  }
  const { resultado, usados, helpers } = transformar(origen);
  const ruta = join(RAIZ, destino);
  mkdirSync(dirname(ruta), { recursive: true });
  if (ESCRIBIR) writeFileSync(ruta, resultado, 'utf8');
  console.log(
    `${destino}: ${resultado.split('\n').length} lineas | importes: ${usados.join(', ') || 'ninguno'} | exports: ${helpers.join(', ') || 'ninguno'}`
  );
}

/**
 * El router tiene una estructura propia: lee el registro de navegacion y el de
 * renderizadores en tiempo de carga, que en modulos ES se resuelven por
 * importacion estatica.
 */
function transformarRouter(origen, destino) {
  const lineas = readFileSync(join(RAIZ, origen), 'utf8').split('\n').map((l) => l.replace(/\r$/, ''));

  // Se localiza el cierre del envoltorio: la linea que cierra la funcion IIFE y
  // la invoca a la vez. Se conserva solo la llave de cierre.
  // Aliases que pasan a ser importaciones o que ya define la cabecera.
  const QUITAR = [
    /^\s*const CooperaLote = root\.CooperaLote = root\.CooperaLote \|\| \{\};$/,
    /^\s*const getStore = \(\) => CooperaLote\.getStore\(\);$/,
    /^\s*const saveStore = \(s\) => CooperaLote\.saveStore\(s\);$/,
    /^\s*const escapeHtml = \(str\) => CooperaLote\.escapeHtml\(str\);$/,
    /^\s*const icono = \(clave\) => CooperaLote\.ICONS\[clave\];$/,
    /^\s*const ROLE_NAV = CooperaLote\.ROLE_NAV;$/,
    /^\s*const ROLE_SIDEBAR_GROUPS = CooperaLote\.ROLE_SIDEBAR_GROUPS;$/,
    /^\s*const SCREEN_RENDERERS = CooperaLote\.SCREEN_RENDERERS;$/
  ];

  // La linea de cierre del envoltorio se descarta entera: la llave que abria el
  // IIFE tampoco se conserva, de modo que el cuerpo queda balanceado.
  const cierre = lineas.findIndex((linea) => /^\s*\}\)\(typeof window/.test(linea));
  const cuerpo = lineas
    .slice(5, cierre === -1 ? lineas.length : cierre)
    .filter((linea) => !/^\s*'use strict';$/.test(linea))
    .filter((linea) => !QUITAR.some((patron) => patron.test(linea)))
    .map((l) => (l.startsWith('  ') ? l.slice(2) : l));

  // Los nombres publicados en el global tambien se exportan como modulos.
  const publicos = new Set();
  const bloque = cuerpo.join('\n');
  const asignacion = bloque.match(/Object\.assign\(CooperaLote, \{([\s\S]*?)\}\);/);
  if (asignacion) {
    for (const linea of asignacion[1].split('\n')) {
      const nombre = linea.trim().match(/^(\w+),?$/);
      if (nombre) publicos.add(nombre[1]);
    }
  }

  const exportadas = cuerpo.map((linea) => {
    const helper = linea.match(/^function (\w+)\(/);
    if (helper && publicos.has(helper[1])) return linea.replace(/^function /, 'export function ');
    return linea;
  });

  // El arranque deja de ser automatico: lo llama src/main.js cuando ya ha
  // publicado la API en window.CooperaLote.
  const texto = exportadas
    .join('\n')
    .replace(/\/\/ Iniciar al cargar el DOM[\s\S]*$/, '')
    .trimEnd();

  const cabecera = [
    "import { CooperaLote } from '../core/global.js';",
    "import { ICONS } from '../core/icons.js';",
    "import { escapeHtml } from '../core/html.js';",
    "import { getStore, saveStore } from '../data/estado.js';",
    "import * as registro from './registry.js';",
    "import { RENDERIZADORES as SCREEN_RENDERERS } from '../screens/index.js';",
    '',
    'const icono = (clave) => ICONS[clave];',
    "const ROLE_NAV = registro.paraRoleNav((clave) => ICONS[clave] || '');",
    "const ROLE_SIDEBAR_GROUPS = registro.paraSidebarGrupos((clave) => ICONS[clave] || '');",
    ''
  ].join('\n');

  const ruta = join(RAIZ, destino);
  mkdirSync(dirname(ruta), { recursive: true });
  const resultado = cabecera + texto + '\n';
  if (ESCRIBIR) writeFileSync(ruta, resultado, 'utf8');
  console.log(`${destino}: ${resultado.split('\n').length} lineas | exports: ${[...publicos].length}`);
}

transformarRouter('js/app.js', 'src/app/app.js');

/**
 * Conversion de un modulo que solo publica funciones en el global (sin
 * renderizadores). Los alias se convierten en importaciones y las funciones
 * publicadas se exportan.
 */
/**
 * Origen de cada alias segun la carpeta del modulo de destino. Se evita
 * escribir las rutas a mano porque cambian de una carpeta a otra.
 */
const IMPORTACIONES = {
  getStore: (c) => `import { getStore } from '${c}data/estado.js';`,
  saveStore: (c) => `import { saveStore } from '${c}data/estado.js';`,
  generateFolio: (c) => `import { generateFolio } from '${c}data/estado.js';`,
  escapeHtml: (c) => `import { escapeHtml } from '${c}core/html.js';`,
  navigateTo: (c) => `import { navigateTo } from '${c}app/app.js';`,
  setRole: (c) => `import { setRole } from '${c}app/app.js';`,
  renderCurrentScreen: (c) => `import { renderCurrentScreen } from '${c}app/app.js';`,
  showToast: (c) => `import { showToast } from '${c}ui/interfaz.js';`,
  openModal: (c) => `import { openModal } from '${c}ui/interfaz.js';`,
  closeModal: (c) => `import { closeModal } from '${c}ui/interfaz.js';`
};

function transformarModulo(origen, destino) {
  const lineas = readFileSync(join(RAIZ, origen), 'utf8').split('\n').map((l) => l.replace(/\r$/, ''));
  // Prefijo relativo desde la carpeta del modulo de destino hacia src/.
  const carpeta = destino.includes('ui/') ? '../' : '../';

  const helperPublicos = new Set();
  for (const linea of lineas) {
    const publicacion = linea.match(/^\s*CooperaLote\.(\w+) = \1;$/);
    if (publicacion) helperPublicos.add(publicacion[1]);
  }

  const aliasUsados = new Set();
  const salida = [];

  for (const linea of lineas) {
    if (/^\s*\(function \(root\) \{/.test(linea)) continue;
    if (/^\s*'use strict';$/.test(linea)) continue;
    if (/const CooperaLote = root\.CooperaLote = root\.CooperaLote \|\| \{\};/.test(linea)) continue;
    if (/^\s*\}\)\(typeof window !== 'undefined' \? window : globalThis\);$/.test(linea)) continue;

    const alias = linea.match(/^\s*const (\w+) = .*CooperaLote\.\1/);
    if (alias && IMPORTACIONES[alias[1]]) {
      aliasUsados.add(alias[1]);
      continue;
    }

    const publicacion = linea.match(/^\s*CooperaLote\.(\w+) = \1;$/);
    if (publicacion) continue;

    const helper = linea.match(/^(\s*)function (\w+)\(/);
    if (helper && helperPublicos.has(helper[2])) {
      salida.push(linea.replace(/^(\s*)function (\w+)\(/, '$1export function $2('));
      continue;
    }

    salida.push(linea);
  }

  const cuerpo = salida.map((l) => (l.startsWith('  ') ? l.slice(2) : l)).join('\n');

  const importaciones = ["import { CooperaLote } from '../core/global.js';"];
  for (const [nombre, construir] of Object.entries(IMPORTACIONES)) {
    if (aliasUsados.has(nombre)) importaciones.push(construir(carpeta));
  }

  const cabecera = `${importaciones.join('\n')}\n\n`;
  const ruta = join(RAIZ, destino);
  mkdirSync(dirname(ruta), { recursive: true });
  const resultado = cabecera + cuerpo;
  if (ESCRIBIR) writeFileSync(ruta, resultado, 'utf8');
  console.log(`${destino}: ${resultado.split('\n').length} lineas | exports: ${helperPublicos.size}`);
}

transformarModulo('js/ui.js', 'src/ui/interfaz.js');
transformarModulo('js/operations.js', 'src/app/operaciones.js');


