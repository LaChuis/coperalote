/**
 * CooperaLote - Escenarios de arranque.
 *
 * El prototipo arranca con datos sinteticos. La guia de recorrido
 * (docs/guia-mini-prueba.md) exige que el guion sea reproducible tras reiniciar y
 * que los folios del guion coincidan con los que muestra la pantalla.
 *
 * Se definen dos escenarios:
 *   - escenarioDemoInicial: estado vacio con contadores en 1, de modo que la primera
 *     produccion sea PROD-0001, la primera entrega ENT-0001, el primer lote
 *     LOT-0001, el primer pedido PED-0001 y la primera salida SAL-0001.
 *   - escenarioCasoBase: el estado final del recorrido 1 y 2 de sistema.md §7
 *     (100.00 kg recibidos, 20.00 kg despachados, 80.00 kg finales) para revisar
 *     las pantallas de balance con datos ya cargados.
 */

import { FECHA_BASE_ISO, displayDeIso } from '../core/dates.js';

const FECHA_BASE = displayDeIso(FECHA_BASE_ISO);

function baseComun() {
  return {
    version: 8,
    counters: { produccion: 1, entrega: 1, lote: 1, pedido: 1, salida: 1 },
    sesion: {
      activa: false,
      email: 'productor@ejemplo.mx',
      nombre: 'Productor 01',
      orientacionInicial: 'produccion',
      tieneEspacioPropio: true,
      tieneOrganizacionVinculada: true
    },
    espaciosAdicionales: [],
    productor: {
      id: 'PR-001',
      nombre: 'Productor 01',
      email: 'productor@ejemplo.mx',
      procedencia: 'Othón P. Blanco',
      espacioNombre: 'Mi producción · Productor 01',
      modalidad: 'integrante',
      disponibleKg: 0.00,
      enRevisionKg: 0.00,
      recibidaKg: 0.00,
      enAclaracionKg: 0.00,
      cosechas: [],
      entregas: []
    },
    organizacion: {
      nombre: 'Cooperativa Apícola del Mayab',
      acopioUbicacion: 'Othón P. Blanco, Quintana Roo',
      codigoInvitacion: 'INV-MAYAB-2026',
      entradasKg: 0.00,
      salidasKg: 0.00,
      perdidasKg: 0.00,
      bodegaKg: 0.00,
      comprometidoKg: 0.00,
      productoresVinculados: 0,
      lotesFormados: 0,
      lotePublicoActivo: true,
      auditSeq: 0,
      productoresList: [],
      lotesList: [],
      clientesList: [],
      pedidosList: [],
      equipoList: [],
      evidenciasList: [],
      offlineQueue: [],
      recepcionesPendientes: [],
      recepcionesHistorial: [],
      salidasHistorial: [],
      historialEventos: []
    }
  };
}

/**
 * Estado inicial de la demonstracion: nada registrado todavia.
 * El guion de docs/guia-mini-prueba.md construye los folios canonicos.
 */
export function escenarioDemoInicial() {
  return baseComun();
}

/**
 * Primer ingreso: el usuario todavia no tiene espacio vinculado (sistema.md §2).
 * La orientacion inicial orienta el recorrido pero no concede permisos.
 */
export function escenarioPrimerIngreso(email = 'nuevo.usuario@ejemplo.mx') {
  const estado = baseComun();
  const correo = String(email || '').trim() || 'nuevo.usuario@ejemplo.mx';
  const nombreBase =
    correo.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) || 'Productor 01';

  estado.sesion = {
    activa: false,
    email: correo,
    nombre: nombreBase,
    orientacionInicial: 'produccion',
    tieneEspacioPropio: false,
    tieneOrganizacionVinculada: false
  };
  estado.productor.nombre = nombreBase;
  estado.productor.email = correo;
  estado.productor.espacioNombre = `Mi producción · ${nombreBase}`;
  estado.productor.modalidad = 'independiente';
  return estado;
}

/**
 * Estado final del recorrido 1 y 2 de sistema.md §7.
 * El espacio propio queda en 0.00 kg despues de la recepcion: la misma miel no
 * puede estar disponible en dos espacios a la vez (§7 linea 301 y §8 linea 345).
 */
export function escenarioCasoBase() {
  const estado = baseComun();

  estado.counters = { produccion: 2, entrega: 2, lote: 2, pedido: 2, salida: 2 };

  estado.productor.cosechas = [
    {
      id: 'PROD-0001',
      fecha: FECHA_BASE,
      fechaIso: FECHA_BASE_ISO,
      tipo: 'Miel de abeja',
      apiario: 'Othón P. Blanco',
      kg: 100.00,
      disponibleKg: 0.00,
      evidencia: 'registro-cosecha-0001.jpg',
      notas: 'Producción propia registrada',
      estado: 'Comprometida en entrega'
    }
  ];

  estado.productor.entregas = [
    {
      id: 'ENT-0001',
      fecha: FECHA_BASE,
      fechaIso: FECHA_BASE_ISO,
      destino: 'Cooperativa Apícola del Mayab',
      procedencia: 'Othón P. Blanco',
      kgDeclarados: 100.00,
      kgBascula: 100.00,
      diferenciaKg: 0.00,
      motivoDiferencia: '',
      evidencia: 'comprobante-entrega-0001.pdf',
      notas: 'Entrega remitida a la organización',
      estado: 'Recibida',
      ticket: 'COMP-0001'
    }
  ];

  estado.productor.disponibleKg = 0.00;
  estado.productor.enRevisionKg = 0.00;
  estado.productor.enAclaracionKg = 0.00;
  estado.productor.recibidaKg = 100.00;

  estado.organizacion.entradasKg = 100.00;
  estado.organizacion.salidasKg = 20.00;
  estado.organizacion.perdidasKg = 0.00;
  estado.organizacion.bodegaKg = 80.00;
  estado.organizacion.comprometidoKg = 0.00;
  estado.organizacion.lotesFormados = 1;
  estado.organizacion.productoresVinculados = 2;
  estado.organizacion.auditSeq = 4;

  estado.organizacion.productoresList = [
    {
      id: 'PR-001',
      nombre: 'Productor 01',
      ubicacion: 'Othón P. Blanco',
      aportacionKg: 100.00,
      estado: 'Activo',
      accesoVinculado: true,
      email: 'productor@ejemplo.mx'
    },
    {
      id: 'PR-002',
      nombre: 'Productor 02',
      ubicacion: 'Bacalar',
      aportacionKg: 0.00,
      estado: 'Registrado en padrón',
      accesoVinculado: false,
      email: ''
    }
  ];

  estado.organizacion.lotesList = [
    {
      id: 'LOT-0001',
      producto: 'Miel de abeja',
      fecha: FECHA_BASE,
      fechaIso: FECHA_BASE_ISO,
      procedencia: 'Othón P. Blanco',
      entradaKg: 100.00,
      salidaKg: 20.00,
      perdidasKg: 0.00,
      existenciaKg: 80.00,
      condicion: 'Disponible',
      publicadoQr: true,
      aportaciones: [
        {
          productorId: 'PR-001',
          productorNombre: 'Productor 01',
          entregaId: 'ENT-0001',
          fecha: FECHA_BASE,
          fechaIso: FECHA_BASE_ISO,
          kg: 100.00
        }
      ]
    }
  ];

  estado.organizacion.clientesList = [
    {
      id: 'CLI-0001',
      nombre: 'Comercializadora Regional del Sur',
      tipo: 'Comercio regional',
      contacto: 'compras@comercializadoraregional.mx',
      ciudad: 'Othón P. Blanco',
      pedidosActivos: 1,
      saldoPorCobrar: 1800.00
    }
  ];

  estado.organizacion.pedidosList = [
    {
      id: 'PED-0001',
      cliente: 'Comercializadora Regional del Sur',
      fechaEntrega: FECHA_BASE_ISO,
      fechaEntregaIso: FECHA_BASE_ISO,
      concepto: 'Miel de abeja',
      presentacion: '500 g',
      factorPresentacionKg: 0.5,
      unidades: 40,
      kgTotales: 20.00,
      precioUnitario: 90.00,
      totalMxn: 3600.00,
      cobradoMxn: 1800.00,
      loteAsignado: 'LOT-0001',
      estadoPedido: 'Confirmado',
      estadoEntrega: 'Entregado',
      estadoCobro: 'Parcial'
    }
  ];

  estado.organizacion.salidasHistorial = [
    {
      id: 'SAL-0001',
      pedidoId: 'PED-0001',
      loteId: 'LOT-0001',
      cliente: 'Comercializadora Regional del Sur',
      fecha: FECHA_BASE,
      fechaIso: FECHA_BASE_ISO,
      kg: 20.00,
      detalle: '40 unidades de 500 g · Lote LOT-0001'
    }
  ];

  estado.organizacion.recepcionesHistorial = [
    {
      id: 'ENT-0001',
      productor: 'Productor 01',
      productorId: 'PR-001',
      procedencia: 'Othón P. Blanco',
      fecha: FECHA_BASE,
      fechaIso: FECHA_BASE_ISO,
      kgDeclarados: 100.00,
      kgBascula: 100.00,
      diferenciaKg: 0.00,
      motivoDiferencia: '',
      evidencia: 'comprobante-entrega-0001.pdf',
      estado: 'Recibida',
      ticket: 'COMP-0001'
    }
  ];

  estado.organizacion.equipoList = [
    {
      nombre: 'Responsable de Operación',
      correo: 'operacion@cooperalote.mx',
      rol: 'Operación de organización',
      alcance: 'Productores, recepción, lotes e inventario',
      estado: 'Activo'
    },
    {
      nombre: 'Responsable Comercial',
      correo: 'comercial@cooperalote.mx',
      rol: 'Comercial',
      alcance: 'Clientes, pedidos, entregas y cobros',
      estado: 'Activo'
    },
    {
      nombre: 'Responsable de Revisión',
      correo: 'revision@cooperalote.mx',
      rol: 'Revisión',
      alcance: 'Evidencias, diferencias e historial',
      estado: 'Invitación pendiente'
    }
  ];

  estado.organizacion.evidenciasList = [
    {
      id: 'EVID-0001',
      archivo: 'comprobante-recepcion-0001.pdf',
      tipo: 'Comprobante de recepción',
      vinculo: 'ENT-0001',
      autor: 'Operación de organización',
      fecha: FECHA_BASE,
      estadoRevision: 'Revisado',
      privacidad: 'Privado (no visible en QR)'
    },
    {
      id: 'EVID-0002',
      archivo: 'revision-calidad-lote-0001.pdf',
      tipo: 'Registro de inspección',
      vinculo: 'LOT-0001',
      autor: 'Revisión',
      fecha: FECHA_BASE,
      estadoRevision: 'Pendiente de revisión',
      privacidad: 'Privado (no visible en QR)'
    }
  ];

  estado.organizacion.historialEventos = [
    {
      secuencia: 4,
      fecha: `${FECHA_BASE} 12:40`,
      persona: 'Comercial',
      accion: 'Cobro registrado',
      objeto: 'PED-0001',
      motivo: 'Registro de cobro parcial recibido',
      cambio: 'Cobrado: $0.00 → $1,800.00 MXN (Saldo: $1,800.00 MXN)'
    },
    {
      secuencia: 3,
      fecha: `${FECHA_BASE} 11:20`,
      persona: 'Comercial',
      accion: 'Salida vinculada a pedido',
      objeto: 'SAL-0001 (LOT-0001)',
      motivo: 'Confirmación de entrega comercial PED-0001',
      cambio: 'Existencia física: 100.00 kg → 80.00 kg'
    },
    {
      secuencia: 2,
      fecha: `${FECHA_BASE} 10:15`,
      persona: 'Operación de organización',
      accion: 'Creación de lote',
      objeto: 'LOT-0001',
      motivo: 'Integración de entrega confirmada ENT-0001',
      cambio: 'Entrada a lote: 100.00 kg (Origen: PR-001)'
    },
    {
      secuencia: 1,
      fecha: `${FECHA_BASE} 09:30`,
      persona: 'Operación de organización',
      accion: 'Recepción confirmada',
      objeto: 'ENT-0001',
      motivo: 'Confirmación de entrega remitida por Productor 01',
      cambio: 'Declarado: 100.00 kg → Recibido: 100.00 kg'
    }
  ];

  return estado;
}

export const ESCENARIOS = {
  demoInicial: escenarioDemoInicial,
  primerIngreso: escenarioPrimerIngreso,
  casoBase: escenarioCasoBase
};
