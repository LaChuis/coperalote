/**
 * CooperaLote - Operacion de produccion propia.
 *
 * Regla: una produccion confirmada suma a la disponibilidad propia del productor y
 * queda registrada con folio. No toca la organizacion: la miel del apiario propio
 * no es entrada de la cooperativa (sistema.md §7).
 */

import { ok, err } from '../../core/result.js';
import { toKg, kgEsPositivo } from '../../core/units.js';
import { normalizarIso, displayDeIso, isoActual } from '../../core/dates.js';
import { siguienteFolio } from '../folio.js';
import { registrarEvento, PERSONA_PRODUCTOR } from '../audit.js';

export function registrarCosecha(repo, datos) {
  const kg = toKg(datos?.kg);
  if (!kgEsPositivo(kg)) {
    return err('cantidad_invalida', 'Ingresa una cantidad neta valida mayor a 0 kg.');
  }

  const fechaIso = normalizarIso(datos?.fechaIso || datos?.fecha, isoActual());
  const tipo = String(datos?.tipo || 'Miel de abeja').trim();
  const apiario = String(datos?.apiario || '').trim();

  return repo.transact((estado) => {
    const productor = estado.productor;
    const folio = siguienteFolio(estado, 'produccion', datos?.folioReservado);

    const cosecha = {
      id: folio,
      fecha: displayDeIso(fechaIso),
      fechaIso,
      tipo,
      apiario,
      kg,
      disponibleKg: kg,
      evidencia: datos?.evidencia || '',
      notas: String(datos?.notas || '').trim(),
      estado: 'Disponible'
    };

    productor.cosechas.unshift(cosecha);
    productor.disponibleKg = Math.round((productor.disponibleKg + kg) * 100) / 100;

    registrarEvento(estado, {
      persona: PERSONA_PRODUCTOR,
      accion: 'Produccion registrada',
      objeto: folio,
      motivo: `Captura de cosecha en ${apiario || 'apiario propio'}`,
      cambio: `Disponible propio: ${(productor.disponibleKg - kg).toFixed(2)} kg → ${productor.disponibleKg.toFixed(2)} kg`
    });

    return ok({ registro: cosecha, folio, kg });
  });
}
