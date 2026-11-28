/**
 * CooperaLote - Padron de productores y equipo de la organizacion.
 *
 * Regla explicita del sistema: registrar a alguien en el padron NO le concede
 * acceso. El alta y la vinculacion de acceso son dos acciones separadas
 * (sistema.md §2 linea 11 y §6 O02).
 */

import { ok, err } from '../../core/result.js';
import { registrarEvento, PERSONA_OPERACION } from '../audit.js';

export function registrarProductor(repo, datos) {
  const nombre = String(datos?.nombre || '').trim();
  const ubicacion = String(datos?.ubicacion || '').trim();

  if (!nombre) {
    return err('nombre_requerido', 'Indica el nombre o razon social del productor.');
  }
  if (!ubicacion) {
    return err('ubicacion_requerida', 'Indica la procedencia (municipio) del productor.');
  }

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const folio = siguienteProductorId(organizacion);

    organizacion.productoresList.push({
      id: folio,
      nombre,
      ubicacion,
      aportacionKg: 0.00,
      estado: 'Registrado en padrón',
      accesoVinculado: false,
      email: ''
    });
    organizacion.productoresVinculados = organizacion.productoresList.length;

    registrarEvento(estado, {
      persona: PERSONA_OPERACION,
      accion: 'Productor registrado en padron',
      objeto: folio,
      motivo: `Alta en padron desde ${ubicacion}`,
      cambio: `Acceso al sistema: no concedido (solo en padron)`
    });

    return ok({ id: folio, nombre, ubicacion, accesoVinculado: false });
  });
}

export function vincularAccesoProductor(repo, datos) {
  const id = String(datos?.id || '').trim();
  const correo = String(datos?.email || '').trim();

  return repo.transact((estado) => {
    const organizacion = estado.organizacion;
    const productor = (organizacion.productoresList || []).find((p) => p.id === id);
    if (!productor) {
      return err('productor_inexistente', 'No se encontro al productor en el padron.');
    }
    if (!correo) {
      return err('correo_requerido', 'Indica el correo electronico de la cuenta del productor.');
    }

    productor.accesoVinculado = true;
    productor.estado = 'Cuenta vinculada';
    productor.email = correo;

    registrarEvento(estado, {
      persona: PERSONA_OPERACION,
      accion: 'Acceso vinculado a productor',
      objeto: id,
      motivo: `Cuenta habilitada para ${productor.nombre}`,
      cambio: 'Acceso al sistema: solo en padron → vinculado'
    });

    return ok({ id, nombre: productor.nombre, email: correo });
  });
}

function siguienteProductorId(organizacion) {
  const numeros = (organizacion.productoresList || [])
    .map((p) => Number(String(p.id || '').split('-')[1]) || 0);
  const mayor = numeros.length ? Math.max(...numeros) : 0;
  return `PR-${String(mayor + 1).padStart(3, '0')}`;
}
