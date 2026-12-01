/**
 * CooperaLote - Puerto de persistencia.
 *
 * Las pantallas y las operaciones nunca escriben en localStorage: hablan con este
 * repositorio. Hoy la implementacion usa localStorage; cuando exista el backend
 * Laravel con Sanctum (ADR-04), se cambia el adaptador y ni la interfaz ni las
 * reglas de negocio se tocan.
 *
 * El repositorio es la unica pieza que conoce el formato de almacenamiento.
 */

import { normalizeState, assertShape, SCHEMA_VERSION } from './schema.js';
import { migrate } from './migrations.js';
import { assertInvariants } from '../domain/balance.js';
import { err, ok } from '../core/result.js';

function clonar(valor) {
  if (typeof structuredClone === 'function') return structuredClone(valor);
  return JSON.parse(JSON.stringify(valor));
}

export function createRepository(adapter) {
  let estadoEnMemoria = null;

  function leerBruto() {
    if (estadoEnMemoria) return estadoEnMemoria;
    const bruto = adapter.read();
    if (!bruto) return null;
    return bruto;
  }

  function escribir(estado) {
    estadoEnMemoria = null;
    adapter.write(estado);
  }

  const repositorio = {
    /**
     * Devuelve el estado normalizado y migrado, o null si no hay estado utilizable.
     */
    load() {
      const bruto = leerBruto();
      if (!bruto) return null;

      const migrado = migrate(bruto);
      if (!migrado) return null;

      const problemas = assertShape(migrado);
      if (problemas.length > 0) return null;

      return migrado;
    },

    /** Carga el estado sembrando el escenario indicado cuando no hay estado valido. */
    loadOrSeed(scenarioInicial) {
      const existente = repositorio.load();
      if (existente) return existente;
      const sembrado = normalizeState(scenarioInicial());
      escribir(sembrado);
      return sembrado;
    },

    save(estado) {
      const normalizado = normalizeState(estado);
      escribir(normalizado);
      return normalizado;
    },

    /**
     * Ejecuta una mutacion de forma atomica: parte de una copia, aplica el cambio,
     * verifica los invariantes y solo entonces guarda. Si algo falla, el estado
     * persistido queda intacto (arquitectura.md: "Transaccion atomica").
     */
    transact(mutacion) {
      const actual = repositorio.load();
      if (!actual) {
        return err('sin_estado', 'No hay un estado valido sobre el que operar.');
      }

      const borrador = clonar(actual);
      const resultado = mutacion(borrador);
      if (!resultado || resultado.ok === false) {
        return resultado || err('mutacion_invalida', 'La operacion no devolvio un resultado valido.');
      }

      const normalizado = normalizeState(borrador);
      const revision = assertInvariants(normalizado);
      if (!revision.ok) {
        return err(
          'invariante_violado',
          'La operacion se rechazo porque rompia una regla del sistema.',
          revision.violaciones
        );
      }

      escribir(normalizado);
      return resultado.ok ? ok(resultado.valor) : resultado;
    },

    /**
     * Descarta el estado persistido y siembra un escenario conocido.
     *
     * No llama a adapter.remove(): escribir(sembrado) ya reemplaza todo el
     * documento, así que borrar antes es redundante -y con un adaptador
     * compartido en vivo (Firebase) es activamente peligroso: remove() y el
     * write() posterior son dos escrituras separadas a la misma ruta, y si
     * la notificacion del remove() llega despues que la del write(), el
     * listener en vivo sobreescribe lo recien sembrado con el vacio.
     */
    reset(scenario) {
      estadoEnMemoria = null;
      const sembrado = normalizeState(scenario());
      escribir(sembrado);
      return sembrado;
    },

    version() {
      return SCHEMA_VERSION;
    }
  };

  return repositorio;
}
