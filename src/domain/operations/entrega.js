/**
 * CooperaLote - Operaciones de entrega y recepcion en bascula.
 *
 * Reglas que gobiernan este archivo (sistema.md §6 P03, O03 y §7):
 *  - Mientras la organizacion revisa, los kilos comprometidos no pueden venderse
 *    como libres: pasan de disponible a "en revision".
 *  - Una diferencia de peso exige motivo y queda "por revisar". No se convierte
 *    automaticamente en merma ni vuelve al saldo disponible (§7 linea 304).
 *  - La organizacion confirma la recepcion; el productor aporta aclaraciones pero no
 *    altera esa confirmacion.
 */

import { ok, err } from '../../core/result.js';
import { toKg, kgEsPositivo, kgEsIgual, KG_TOLERANCE, formatKg } from '../../core/units.js';
import { normalizarIso, displayDeIso, isoActual } from '../../core/dates.js';
import { siguienteFolio, comprobanteDeEntrega } from '../folio.js';
import { registrarEvento, PERSONA_PRODUCTOR, PERSONA_OPERACION } from '../audit.js';

export function prepararEntrega(repo, datos) {
  const kg = toKg(datos?.kg);
  if (!kgEsPositivo(kg)) {
    return err('cantidad_invalida', 'Ingresa una cantidad declarada mayor a 0 kg.');
  }

  return repo.transact((estado) => {
    const productor = estado.productor;
    const organizacion = estado.organizacion;

    if (kg > productor.disponibleKg + KG_TOLERANCE) {
      return err(
        'excede_disponible',
        `La cantidad supera tu disponible propio (${productor.disponibleKg.toFixed(2)} kg).`
      );
    }

    const fechaIso = normalizarIso(datos?.fechaIso || datos?.fecha, isoActual());
    const folio = siguienteFolio(estado, 'entrega', datos?.folioReservado);
    const destino = String(datos?.destino || organizacion.nombre).trim();
    const procedencia = String(datos?.procedencia || productor.procedencia).trim();
    const notas = String(datos?.notas || '').trim();

    const disponibleAntes = productor.disponibleKg;
    productor.disponibleKg = Math.max(0, Math.round((productor.disponibleKg - kg) * 100) / 100);
    productor.enRevisionKg = Math.round((productor.enRevisionKg + kg) * 100) / 100;

    consumirCosechas(productor.cosechas, kg);

    const entrega = {
      id: folio,
      fecha: displayDeIso(fechaIso),
      fechaIso,
      destino,
      procedencia,
      kgDeclarados: kg,
      kgBascula: null,
      diferenciaKg: 0.00,
      motivoDiferencia: '',
      evidencia: '',
      notas,
      estado: 'Enviada',
      ticket: comprobanteDeEntrega(folio)
    };

    productor.entregas.unshift(entrega);
    organizacion.recepcionesPendientes.unshift({
      id: folio,
      productor: productor.nombre,
      productorId: productor.id,
      procedencia,
      fecha: entrega.fecha,
      fechaIso,
      kgDeclarados: kg,
      kgBascula: kg,
      notas,
      estado: 'Por recibir'
    });

    registrarEvento(estado, {
      persona: PERSONA_PRODUCTOR,
      accion: 'Entrega remitida',
      objeto: folio,
      motivo: `Remision a ${destino}`,
      cambio: `Disponible propio: ${disponibleAntes.toFixed(2)} kg → ${productor.disponibleKg.toFixed(2)} kg (${kg.toFixed(2)} kg en revision)`
    });

    return ok({ registro: entrega, folio, kg });
  });
}

/**
 * Consume el kg comprometido de las cosechas mas antiguas.
 */
function consumirCosechas(cosechas, kg) {
  let restante = kg;
  for (const cosecha of cosechas) {
    if (restante <= 0) break;
    const disponible = toKg(cosecha.disponibleKg);
    if (disponible <= 0) continue;
    if (disponible <= restante) {
      restante = Math.round((restante - disponible) * 100) / 100;
      cosecha.disponibleKg = 0;
      cosecha.estado = 'Comprometida en entrega';
    } else {
      cosecha.disponibleKg = Math.round((disponible - restante) * 100) / 100;
      cosecha.estado = `Disponible (${cosecha.disponibleKg.toFixed(2)} de ${toKg(cosecha.kg).toFixed(2)} kg)`;
      restante = 0;
    }
  }
}

/**
 * Confirma la recepcion en bascula.
 * Con diferencia exige motivo: sin el, la operacion se rechaza y la entrega sigue
 * en la bandeja de "Por recibir" (§6 O03).
 */
export function confirmarRecepcion(repo, datos) {
  const entregaId = String(datos?.entregaId || '').trim();
  const kgBascula = toKg(datos?.kgBascula);
  const motivo = String(datos?.motivoDiferencia || '').trim();

  if (!entregaId) {
    return err('entrega_inexistente', 'No se encontro la entrega a confirmar.');
  }
  if (!kgEsPositivo(kgBascula)) {
    return err('peso_invalido', 'Ingresa un peso recibido valido mayor a 0 kg.');
  }

  // La humedad es obligatoria: no se confirma una recepcion sin medirla en
  // ese momento, para que nunca aparezca un valor inventado despues en la
  // pantalla de trazabilidad.
  const humedadTexto = String(datos?.humedad ?? '').trim();
  if (humedadTexto === '') {
    return err('humedad_requerida', 'Ingresa la humedad medida con el refractómetro antes de confirmar.');
  }
  const valorHumedad = Number(humedadTexto);
  if (!Number.isFinite(valorHumedad) || valorHumedad < 0 || valorHumedad > 100) {
    return err('humedad_invalida', 'La humedad debe ser un porcentaje entre 0 y 100.');
  }
  const humedad = Math.round(valorHumedad * 10) / 10;

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const productor = estado.productor;

    const indice = organizacion.recepcionesPendientes.findIndex((r) => r.id === entregaId);
    if (indice === -1) {
      return err('entrega_inexistente', 'No se encontro la entrega en la lista Por recibir.');
    }

    const pendiente = organizacion.recepcionesPendientes[indice];
    const declarado = toKg(pendiente.kgDeclarados);
    const diferencia = Math.round((declarado - kgBascula) * 100) / 100;

    if (!kgEsIgual(diferencia, 0) && !motivo) {
      return err(
        'diferencia_sin_motivo',
        'Cuando hay diferencia de peso, debes indicar el motivo u observacion antes de confirmar.'
      );
    }

    organizacion.recepcionesPendientes.splice(indice, 1);
    organizacion.entradasKg = Math.round((organizacion.entradasKg + kgBascula) * 100) / 100;
    organizacion.bodegaKg = Math.round((organizacion.bodegaKg + kgBascula) * 100) / 100;

    const lote = integrarEnLote(organizacion, pendiente, kgBascula);

    const enRevisionAntes = productor.enRevisionKg;
    productor.enRevisionKg = Math.max(0, Math.round((productor.enRevisionKg - declarado) * 100) / 100);
    productor.recibidaKg = Math.round((productor.recibidaKg + kgBascula) * 100) / 100;

    const conDiferencia = !kgEsIgual(diferencia, 0);
    if (conDiferencia) {
      productor.enAclaracionKg = Math.round((productor.enAclaracionKg + Math.abs(diferencia)) * 100) / 100;
    }

    pendiente.kgBascula = kgBascula;
    pendiente.diferenciaKg = diferencia;
    pendiente.motivoDiferencia = motivo;
    pendiente.humedad = humedad;
    pendiente.estado = conDiferencia ? 'Con diferencia' : 'Recibida';
    organizacion.recepcionesHistorial.unshift(pendiente);

    const entregaPropia = (productor.entregas || []).find((e) => e.id === entregaId);
    if (entregaPropia) {
      entregaPropia.kgBascula = kgBascula;
      entregaPropia.diferenciaKg = diferencia;
      entregaPropia.motivoDiferencia = motivo;
      entregaPropia.estado = pendiente.estado;
    }

    registrarEvento(estado, {
      persona: PERSONA_OPERACION,
      accion: conDiferencia ? 'Recepcion con diferencia' : 'Recepcion confirmada',
      objeto: entregaId,
      motivo: motivo || 'Confirmacion de entrega sin diferencia',
      cambio: `Declarado: ${declarado.toFixed(2)} kg → Recibido: ${kgBascula.toFixed(2)} kg${
        conDiferencia ? ` (Diferencia por revisar: ${diferencia.toFixed(2)} kg)` : ''
      } · Humedad medida: ${humedad.toFixed(1)}%`
    });

    if (conDiferencia) {
      registrarEvento(estado, {
        persona: PERSONA_OPERACION,
        accion: 'Diferencia acotada en revision',
        objeto: entregaId,
        motivo: 'La diferencia no se convierte en merma ni vuelve al saldo disponible sin resolver su destino',
        cambio: `En revision: ${enRevisionAntes.toFixed(2)} kg → ${productor.enRevisionKg.toFixed(2)} kg · Por aclarar: ${productor.enAclaracionKg.toFixed(2)} kg`
      });
    }

    return ok({
      registro: pendiente,
      entregaId,
      kgBascula,
      diferenciaKg: diferencia,
      loteId: lote?.id || null,
      estado: pendiente.estado
    });
  });
}

/**
 * Integra la recepcion en un lote sin duplicar la entrada (sistema.md §7 linea 302).
 */
function integrarEnLote(organizacion, pendiente, kg) {
  const existente = (organizacion.lotesList || [])[0];
  const fechaIso = normalizarIso(pendiente.fechaIso || pendiente.fecha, isoActual());

  if (!existente) {
    const lote = {
      id: siguienteFolio({ counters: organizacion.counters }, 'lote'),
      producto: 'Miel de abeja',
      fecha: displayDeIso(fechaIso),
      fechaIso,
      procedencia: pendiente.procedencia || 'Procedencia declarada',
      entradaKg: kg,
      salidaKg: 0.00,
      perdidasKg: 0.00,
      existenciaKg: kg,
      condicion: 'Disponible',
      publicadoQr: true,
      aportaciones: [
        {
          productorId: pendiente.productorId || 'PR-001',
          productorNombre: pendiente.productor,
          entregaId: pendiente.id,
          fecha: displayDeIso(fechaIso),
          fechaIso,
          kg
        }
      ]
    };
    organizacion.lotesList = [lote];
    organizacion.lotesFormados = (organizacion.lotesFormados || 0) + 1;
    return lote;
  }

  existente.entradaKg = Math.round((existente.entradaKg + kg) * 100) / 100;
  existente.existenciaKg = Math.round((existente.existenciaKg + kg) * 100) / 100;
  if (!existente.aportaciones) existente.aportaciones = [];
  existente.aportaciones.unshift({
    productorId: pendiente.productorId || 'PR-001',
    productorNombre: pendiente.productor,
    entregaId: pendiente.id,
    fecha: displayDeIso(fechaIso),
    fechaIso,
    kg
  });
  return existente;
}

export { formatKg };
