/**
 * CooperaLote - API de estado para la interfaz.
 *
 * Punto unico por el que la interfaz lee y escribe el estado. Las pantallas no
 * tocan localStorage: hablan con el repositorio, que migra, normaliza y valida.
 *
 * Reemplaza a js/store.js, que hacia lo mismo pero duplicando el esquema y
 * borrando el estado del usuario cuando cambiaba la version.
 */

import { createRepository } from './repository.js';
import { createFirebaseStateAdapter, sincronizarEstadoRemoto } from './firebaseStateAdapter.js';
import { escenarioDemoInicial, escenarioCasoBase, escenarioPrimerIngreso } from './seed.js';
import { siguienteFolio } from '../domain/folio.js';

const CLAVE = 'cooperalote_v2_store';

export const repo = createRepository(createFirebaseStateAdapter());
export { sincronizarEstadoRemoto };

export const ESCENARIOS = {
  demoInicial: escenarioDemoInicial,
  casoBase: escenarioCasoBase,
  primerIngreso: escenarioPrimerIngreso
};

/**
 * Devuelve el estado persistido, migrado a la version vigente.
 * Si no hay estado valido, siembra el escenario de arranque.
 */
export function getStore() {
  return repo.loadOrSeed(() => ESCENARIOS.demoInicial());
}

export function saveStore(estado) {
  return repo.save(estado);
}

/**
 * Reserva el siguiente folio de un tipo. Muta los contadores del estado y lo
 * guarda, de modo que el folio nunca se repite.
 */
export function generateFolio(tipo) {
  const estado = getStore();
  const folio = siguienteFolio(estado, tipo);
  saveStore(estado);
  return folio;
}

/**
 * Restaura el caso base documentado en sistema.md §7 (100 kg recibidos, 20 kg
 * despachados, 80 kg finales).
 */
export function resetSimulation() {
  repo.reset(() => ESCENARIOS.casoBase());
  if (typeof globalThis.CooperaLote?.showToast === 'function') {
    globalThis.CooperaLote.showToast('Recorrido restaurado al estado base (100 kg → 20 kg → 80 kg)');
  }
  globalThis.CooperaLote?.renderCurrentScreen?.();
}

/**
 * Inicia el estado de primer ingreso: la persona aun no tiene espacio
 * vinculado (sistema.md §2).
 */
export function startFirstTimeFlow(correo) {
  const limpio = (correo || '').trim() || 'nuevo.usuario@ejemplo.mx';
  const sembrado = repo.reset(() => ESCENARIOS.primerIngreso(limpio));
  sembrado.sesion.activa = true;
  saveStore(sembrado);
  return sembrado;
}

export { CLAVE };
