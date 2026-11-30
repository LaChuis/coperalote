/**
 * CooperaLote - Sesion, orientacion inicial y espacios de trabajo.
 *
 * Regla del primer ingreso (sistema.md §2 linea 46): se pregunta que necesita
 * hacer y esa seleccion orienta el recorrido, pero NO concede permisos sobre una
 * organizacion. Participar requiere una vinculacion o invitacion explicita.
 */

import { ok, err } from '../../core/result.js';
import { registrarEvento, PERSONA_PRODUCTOR } from '../audit.js';

export const ORIENTACIONES = ['produccion', 'recepcion', 'ventas'];

export function iniciarSesion(repo, datos) {
  const correo = String(datos?.email || '').trim();
  if (!correo) {
    return err('correo_requerido', 'Ingresa tu correo electronico para entrar.');
  }

  return repo.transact((estado) => {
    estado.sesion.activa = true;
    estado.sesion.email = correo;
    if (datos?.nombre) estado.sesion.nombre = String(datos.nombre).trim();
    return ok({ email: correo, activa: true });
  });
}

export function cerrarSesion(repo) {
  return repo.transact((estado) => {
    estado.sesion.activa = false;
    return ok({ activa: false });
  });
}

export function elegirOrientacion(repo, datos) {
  const orientacion = String(datos?.orientacion || '').trim();
  if (!ORIENTACIONES.includes(orientacion)) {
    return err('orientacion_invalida', 'Elige que necesitas hacer para orientar el recorrido.');
  }

  return repo.transact((estado) => {
    estado.sesion.orientacionInicial = orientacion;
    return ok({ orientacion });
  });
}

export function crearEspacioPropio(repo, datos) {
  const titular = String(datos?.titular || '').trim();
  const procedencia = String(datos?.procedencia || '').trim();
  const modalidad = String(datos?.modalidad || 'independiente').trim();

  if (!titular) return err('titular_requerido', 'Indica el nombre del productor o titular.');
  if (!procedencia) return err('procedencia_requerida', 'Indica la procedencia general (municipio).');

  return repo.transact((estado) => {
    estado.sesion.tieneEspacioPropio = true;
    estado.sesion.nombre = titular;
    estado.productor.nombre = titular;
    estado.productor.procedencia = procedencia;
    estado.productor.espacioNombre = `Mi producción · ${titular}`;
    estado.productor.modalidad = modalidad;

    registrarEvento(estado, {
      persona: PERSONA_PRODUCTOR,
      accion: 'Espacio propio creado',
      objeto: `Mi producción · ${titular}`,
      motivo: `Trabajo independiente con procedencia ${procedencia}`,
      cambio: 'Espacio propio: no vinculado → vinculado'
    });

    return ok({ titular, procedencia, modalidad, espacioNombre: estado.productor.espacioNombre });
  });
}

export function aceptarInvitacion(repo, datos) {
  const codigo = String(datos?.codigo || '').trim();
  const organizacion = String(datos?.organizacion || '').trim();

  if (!codigo || codigo.length < 4) {
    return err('codigo_invalido', 'Codigo de invitacion invalido. Verifica con el responsable de la organizacion.');
  }

  return repo.transact((estado) => {
    estado.sesion.tieneOrganizacionVinculada = true;
    estado.sesion.tieneEspacioComercial = true;
    if (organizacion) estado.organizacion.nombre = organizacion;
    estado.organizacion.codigoInvitacion = codigo;

    registrarEvento(estado, {
      persona: PERSONA_PRODUCTOR,
      accion: 'Invitacion aceptada',
      objeto: estado.organizacion.nombre,
      motivo: 'Vinculacion explicita con la organizacion',
      cambio: 'Organizacion vinculada: no → si'
    });

    return ok({ codigo, organizacion: estado.organizacion.nombre });
  });
}

export function crearEspacioOrganizacion(repo, datos) {
  const nombre = String(datos?.nombre || '').trim();
  const acopioUbicacion = String(datos?.acopioUbicacion || '').trim();

  if (!nombre) return err('nombre_requerido', 'Indica el nombre de la organización o cooperativa.');

  return repo.transact((estado) => {
    estado.sesion.tieneOrganizacionVinculada = true;
    estado.organizacion.nombre = nombre;
    if (acopioUbicacion) estado.organizacion.acopioUbicacion = acopioUbicacion;

    registrarEvento(estado, {
      persona: PERSONA_PRODUCTOR,
      accion: 'Centro de acopio configurado',
      objeto: nombre,
      motivo: 'Alta de centro de acopio independiente',
      cambio: 'Organizacion vinculada: no → si'
    });

    return ok({ nombre, acopioUbicacion });
  });
}

export function habilitarEspacioComercial(repo, datos) {
  const nombre = String(datos?.nombre || '').trim();

  return repo.transact((estado) => {
    estado.sesion.tieneEspacioComercial = true;
    if (nombre) estado.organizacion.nombre = nombre;

    registrarEvento(estado, {
      persona: PERSONA_PRODUCTOR,
      accion: 'Espacio comercial activado',
      objeto: estado.organizacion.nombre,
      motivo: 'Gestion de pedidos, clientes y cobros',
      cambio: 'Espacio comercial: activo'
    });

    return ok({ comercial: true, nombre: estado.organizacion.nombre });
  });
}
