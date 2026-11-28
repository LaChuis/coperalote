/**
 * CooperaLote - Equipo y permisos de la organizacion.
 *
 * El padron de integrantes vive en la organizacion y cada persona tiene un rol,
 * un alcance y un estado. Un integrante suspendido conserva la autoria de sus
 * registros (sistema.md §6 G01).
 */

import { ok, err } from '../../core/result.js';
import { registrarEvento, PERSONA_GESTION } from '../audit.js';

export function invitarMiembro(repo, datos) {
  const nombre = String(datos?.nombre || '').trim();
  const correo = String(datos?.correo || '').trim();
  const rol = String(datos?.rol || '').trim();

  if (!nombre) return err('nombre_requerido', 'Indica el nombre del integrante.');
  if (!correo) return err('correo_requerido', 'Indica el correo electronico del integrante.');
  if (!rol) return err('rol_requerido', 'Indica el rol dentro de la cooperativa.');

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    organizacion.equipoList.push({
      nombre,
      correo,
      rol,
      alcance: String(datos?.alcance || 'Operaciones asignadas'),
      estado: 'Invitación pendiente'
    });

    registrarEvento(estado, {
      persona: PERSONA_GESTION,
      accion: 'Invitacion de integrante',
      objeto: correo,
      motivo: `Rol asignado: ${rol}`,
      cambio: `Integrantes del equipo: ${organizacion.equipoList.length}`
    });

    return ok({ nombre, correo, rol, total: organizacion.equipoList.length });
  });
}

export function cambiarEstadoMiembro(repo, datos) {
  const correo = String(datos?.correo || '').trim();
  const nuevoEstado = String(datos?.estado || '').trim();

  if (!correo) return err('correo_requerido', 'Indica el correo del integrante.');
  if (!nuevoEstado) return err('estado_requerido', 'Indica el estado del integrante.');

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const miembro = (organizacion.equipoList || []).find((m) => m.correo === correo);
    if (!miembro) {
      return err('miembro_inexistente', 'No se encontro al integrante en el equipo.');
    }
    const estadoAntes = miembro.estado;
    miembro.estado = nuevoEstado;

    registrarEvento(estado, {
      persona: PERSONA_GESTION,
      accion: 'Estado de integrante actualizado',
      objeto: correo,
      motivo: `Rol: ${miembro.rol}`,
      cambio: `Estado: ${estadoAntes} → ${nuevoEstado}`
    });

    return ok({ correo, estado: nuevoEstado });
  });
}
