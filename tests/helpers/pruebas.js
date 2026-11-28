/**
 * CooperaLote - Utilidades compartidas por las pruebas.
 */

import { createRepository } from '../../src/data/repository.js';
import { createMemoryAdapter } from '../../src/data/localStorageAdapter.js';
import { escenarioDemoInicial, escenarioCasoBase } from '../../src/data/seed.js';

/**
 * Repositorio en memoria con un escenario de partida.
 */
export function repositorioDePrueba(scenario = escenarioDemoInicial) {
  const adapter = createMemoryAdapter(scenario());
  return createRepository(adapter);
}

export { escenarioDemoInicial, escenarioCasoBase };

/**
 * Lee un valor del estado con una ruta de puntos.
 */
export function leer(estado, ruta) {
  return ruta.split('.').reduce((valor, clave) => (valor == null ? valor : valor[clave]), estado);
}

/**
 * Error de asercion con mensaje explicito, para que un fallo indique la regla
 * que se rompio y no solo el numero que no coincide.
 */
export function afirmar(condicion, mensaje) {
  if (!condicion) {
    throw new Error(mensaje);
  }
}

export function afirmarIgual(actual, esperado, etiqueta) {
  afirmar(
    actual === esperado,
    `${etiqueta}: se esperaba ${JSON.stringify(esperado)} y se obtuvo ${JSON.stringify(actual)}`
  );
}

export function afirmarCercano(actual, esperado, etiqueta, tolerancia = 0.01) {
  afirmar(
    Math.abs(Number(actual) - Number(esperado)) <= tolerancia,
    `${etiqueta}: se esperaba ${esperado} +/- ${tolerancia} y se obtuvo ${actual}`
  );
}
