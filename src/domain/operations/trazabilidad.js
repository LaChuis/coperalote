/**
 * CooperaLote - Publicacion de la vista publica por codigo QR.
 *
 * La vista publica expone solo producto, identificador de lote, organizacion,
 * procedencia general autorizada y fecha. Nunca datos personales, documentos
 * privados ni cantidades internas (sistema.md §6 C01 y README.md §7.3.H).
 * Publicar y retirar son acciones separadas y auditadas.
 */

import { ok } from '../../core/result.js';
import { registrarEvento, PERSONA_OPERACION } from '../audit.js';

export function definirPublicacionLote(repo, datos) {
  const publicar = Boolean(datos?.publicar);

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const antes = organizacion.lotePublicoActivo !== false;
    organizacion.lotePublicoActivo = publicar;

    for (const lote of organizacion.lotesList || []) {
      lote.publicadoQr = publicar;
    }

    registrarEvento(estado, {
      persona: PERSONA_OPERACION,
      accion: publicar ? 'Publicacion QR activada' : 'Publicacion QR retirada',
      objeto: (organizacion.lotesList || [])[0]?.id || 'Lote',
      motivo: 'Consulta publica: producto, identificador, organizacion, procedencia general y fecha',
      cambio: `Publicacion: ${antes ? 'activa' : 'retirada'} → ${publicar ? 'activa' : 'retirada'}`
    });

    return ok({ publicar, lotePublicoActivo: organizacion.lotePublicoActivo });
  });
}
