/**
 * CooperaLote - Carga de los scripts clasicos del nucleo legado.
 *
 * El nucleo actual (js/*.js) son scripts clasicos que se publican en
 * window.CooperaLote. Para comprobarlos desde las pruebas se ejecutan en el
 * contexto global con un DOM minimo, igual que hacia el explorador.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const SCRIPTS_LEGADOS = [
  'js/constants.js',
  'js/store.js',
  'js/ui.js',
  'js/operations.js',
  'js/screens/auth.js',
  'js/screens/productor.js',
  'js/screens/acopio.js',
  'js/screens/comercial.js',
  'js/screens/trazabilidad.js',
  'js/screens/gestion.js',
  'js/app.js'
];

function crearElemento() {
  return {
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() {
        return false;
      }
    },
    style: {},
    addEventListener() {},
    appendChild() {},
    innerHTML: '',
    textContent: '',
    value: ''
  };
}

function crearDom() {
  return {
    readyState: 'complete',
    addEventListener() {},
    getElementById() {
      return null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    body: {
      classList: {
        add() {},
        remove() {},
        contains() {
          return false;
        }
      }
    },
    createElement() {
      return crearElemento();
    }
  };
}

/**
 * Prepara el entorno global del navegador y ejecuta los scripts legados.
 * Devuelve el objeto window.CooperaLote.
 */
export function prepararEntornoLegacy() {
  const almacen = {};
  globalThis.window = globalThis;
  globalThis.document = crearDom();
  globalThis.localStorage = {
    getItem(clave) {
      return Object.prototype.hasOwnProperty.call(almacen, clave) ? almacen[clave] : null;
    },
    setItem(clave, valor) {
      almacen[clave] = String(valor);
    },
    removeItem(clave) {
      delete almacen[clave];
    }
  };
  globalThis.location = { search: '', pathname: '/', href: 'http://localhost/' };
  globalThis.history = { replaceState() {} };
  globalThis.scrollTo = () => {};

  for (const ruta of SCRIPTS_LEGADOS) {
    const codigo = readFileSync(join(RAIZ, ruta), 'utf8');
    vm.runInThisContext(codigo, { filename: ruta });
  }

  return globalThis.CooperaLote;
}

/**
 * Carga los scripts legados en un contexto aislado (para pruebas que no deben
 * tocar el entorno global).
 */
export function cargarNucleoLegado() {
  const contexto = {};
  contexto.window = contexto;
  contexto.globalThis = contexto;
  contexto.document = crearDom();
  contexto.localStorage = {
    getItem() {
      return null;
    },
    setItem() {},
    removeItem() {}
  };
  contexto.setTimeout = setTimeout;
  contexto.clearTimeout = clearTimeout;
  contexto.console = console;
  contexto.location = { search: '', pathname: '/', href: 'http://localhost/' };
  contexto.history = { replaceState() {} };
  contexto.scrollTo = () => {};

  vm.createContext(contexto);
  for (const ruta of SCRIPTS_LEGADOS) {
    const codigo = readFileSync(join(RAIZ, ruta), 'utf8');
    vm.runInContext(codigo, contexto, { filename: ruta });
  }
  return contexto.CooperaLote;
}
