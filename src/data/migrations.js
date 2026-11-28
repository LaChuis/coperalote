/**
 * CooperaLote - Migraciones del estado persistido.
 *
 * El prototipo anterior usaba la version 7 y, al detectar una version distinta,
 * reemplazaba todo el estado por el caso base. Eso hacia que cualquier cambio de
 * esquema borrara el trabajo del usuario sin aviso.
 *
 * A partir de aqui una migracion es una funcion que transforma el estado de la
 * version N al estado de la version N+1. La cadena se aplica en orden y el
 * repositorio solo guarda cuando la cadena termina.
 */

import { SCHEMA_VERSION, normalizeState } from './schema.js';

function folioNumerico(id, prefijo) {
  if (typeof id !== 'string') return 0;
  if (!id.startsWith(prefijo)) return 0;
  const numero = Number(id.slice(prefijo.length));
  return Number.isFinite(numero) ? numero : 0;
}

/**
 * En la version 7 los contadores guardaban el ultimo folio emitido. En la version 8
 * guardan el siguiente folio a emitir, que es lo que hace falta para no repetir un
 * identificador. Se recalcula desde los registros existentes.
 */
function recalcularContadores(estado) {
  const maximo = (lista, prefijo) =>
    (lista || []).reduce((mayor, registro) => Math.max(mayor, folioNumerico(registro?.id, prefijo)), 0);

  const prod = estado.productor || {};
  const org = estado.organizacion || {};

  return {
    produccion: maximo(prod.cosechas, 'PROD-') + 1,
    entrega: maximo(prod.entregas, 'ENT-') + 1,
    lote: maximo(org.lotesList, 'LOT-') + 1,
    pedido: maximo(org.pedidosList, 'PED-') + 1,
    salida: maximo(org.salidasHistorial, 'SAL-') + 1
  };
}

/**
 * Version 7 a version 8:
 *  - los contadores pasan a Semantica de "siguiente folio".
 *  - se agrega la fecha ISO a cada registro, para ordenar y filtrar por periodo.
 *  - se normalizan las denominaciones de estado a la forma canonica.
 *  - se agrega el consecutivo de la bitacora.
 */
function migrar7a8(estado) {
  const destino = normalizeState({ ...estado, version: SCHEMA_VERSION });
  destino.counters = recalcularContadores(destino);
  destino.organizacion.auditSeq = (estado.organizacion?.historialEventos || []).length;
  destino.organizacion.historialEventos = (destino.organizacion.historialEventos || []).map(
    (evento, indice) => ({
      ...evento,
      secuencia: evento.secuencia ?? destino.organizacion.historialEventos.length - indice
    })
  );
  return destino;
}

const MIGRACIONES = {
  7: migrar7a8
};

/**
 * Aplica la cadena de migraciones hasta SCHEMA_VERSION.
 * Devuelve null si la version de partida no tiene camino conocido, para que el
 * repositorio pueda sembrar un escenario conocido en lugar de adivinar.
 */
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return null;

  let version = Number(raw.version);
  if (!Number.isFinite(version)) return null;
  if (version === SCHEMA_VERSION) return normalizeState(raw);
  if (version > SCHEMA_VERSION) return null;

  let estado = raw;
  while (version < SCHEMA_VERSION) {
    const paso = MIGRACIONES[version];
    if (!paso) return null;
    estado = paso(estado);
    version += 1;
  }
  return estado;
}

export { SCHEMA_VERSION };
