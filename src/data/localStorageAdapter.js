/**
 * CooperaLote - Adaptador de persistencia sobre localStorage.
 *
 * Comparte la clave que ya usa el prototipo ("cooperalote_v2_store") para que el
 * estado existente sobreviva a la migracion y el guion no se reinicie.
 */

export const CLAVE_ALMACENAMIENTO = 'cooperalote_v2_store';

export function createLocalStorageAdapter(storage = globalThis.localStorage) {
  return {
    read() {
      try {
        const texto = storage.getItem(CLAVE_ALMACENAMIENTO);
        if (!texto) return null;
        return JSON.parse(texto);
      } catch (error) {
        console.warn('No se pudo leer el estado almacenado:', error.message);
        return null;
      }
    },

    write(estado) {
      try {
        storage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(estado));
      } catch (error) {
        console.warn('No se pudo guardar el estado:', error.message);
      }
    },

    remove() {
      try {
        storage.removeItem(CLAVE_ALMACENAMIENTO);
      } catch (error) {
        console.warn('No se pudo limpiar el estado:', error.message);
      }
    }
  };
}

export function createMemoryAdapter(estadoInicial = null) {
  let contenido = estadoInicial;
  return {
    read() {
      return contenido ? JSON.parse(JSON.stringify(contenido)) : null;
    },
    write(estado) {
      contenido = JSON.parse(JSON.stringify(estado));
    },
    remove() {
      contenido = null;
    }
  };
}
