/**
 * CooperaLote - Ajustes de inventario.
 *
 * Toda salida de bodega que no provenga de un pedido comercial se registra como
 * perdida documentada, con motivo. No existe la merma automatica: la diferencia
 * entre lo declarado y lo recibido se trata aparte, en la recepcion (sistema.md
 * §6 O05 y §7 linea 304).
 */

import { ok, err } from '../../core/result.js';
import { toKg, kgEsPositivo } from '../../core/units.js';
import { registrarEvento, PERSONA_OPERACION } from '../audit.js';

export function ajustarInventario(repo, datos) {
  const kg = toKg(datos?.kg);
  const motivo = String(datos?.motivo || '').trim();

  if (!kgEsPositivo(kg)) {
    return err('cantidad_invalida', 'Ingresa una cantidad a ajustar mayor a 0 kg.');
  }
  if (!motivo) {
    return err('motivo_requerido', 'Todo ajuste de inventario requiere un motivo documentado.');
  }

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const bodegaAntes = organizacion.bodegaKg || 0;

    if (kg > bodegaAntes + 0.01) {
      return err(
        'existencia_insuficiente',
        `La existencia en bodega (${bodegaAntes.toFixed(2)} kg) no cubre el ajuste de ${kg.toFixed(2)} kg.`
      );
    }

    organizacion.bodegaKg = Math.max(0, Math.round((bodegaAntes - kg) * 100) / 100);
    organizacion.perdidasKg = Math.round((organizacion.perdidasKg + kg) * 100) / 100;

    const lote = (organizacion.lotesList || []).find((l) => toKg(l.existenciaKg) > 0);
    if (lote) {
      lote.existenciaKg = Math.max(0, Math.round((lote.existenciaKg - kg) * 100) / 100);
      lote.perdidasKg = Math.round(((lote.perdidasKg || 0) + kg) * 100) / 100;
    }

    registrarEvento(estado, {
      persona: PERSONA_OPERACION,
      accion: 'Ajuste de inventario documentado',
      objeto: lote ? lote.id : 'Bodega',
      motivo,
      cambio: `Existencia fisica: ${bodegaAntes.toFixed(2)} kg → ${organizacion.bodegaKg.toFixed(2)} kg · Perdidas documentadas: ${(organizacion.perdidasKg - kg).toFixed(2)} kg → ${organizacion.perdidasKg.toFixed(2)} kg`
    });

    return ok({ kg, bodega: organizacion.bodegaKg, perdidas: organizacion.perdidasKg, loteId: lote?.id || null });
  });
}
