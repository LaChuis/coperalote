/**
 * CooperaLote - Almacén Central Reactivo (Store)
 * Implementa fielmente el modelo de datos y recorridos definidos en mockups/sistema.md y docs/prototipo.md:
 * - Recorrido 1: Productor integrante -> Organización (100.00 kg producción -> ENT-0001 -> LOT-0001)
 * - Recorrido 2: Organización -> Venta -> Entrega -> Cobro (PED-0001: 40 u x 500g = 20.00 kg, $3,600.00 MXN; SAL-0001; cobro $1,800.00 MXN; saldo 80.00 kg)
 * - Recorrido 3: Productor independiente que produce y vende en su propio espacio.
 * - Estados de Primera Vez (0 registros / sin espacio vinculado) para iniciar el recorrido desde cero.
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  const STORE_STORAGE_KEY = 'cooperalote_v2_store';
  const STORE_SCHEMA_VERSION = 7;

  // Estado con el caso base documentado en mockups/sistema.md §7 y docs/prototipo.md
  const INITIAL_STORE_DATA = {
    version: STORE_SCHEMA_VERSION,
    counters: {
      produccion: 2,
      entrega: 2,
      lote: 2,
      pedido: 2,
      salida: 2
    },
    sesion: {
      activa: false,
      email: 'productor@ejemplo.mx',
      nombre: 'Productor 01',
      orientacionInicial: 'produccion', // 'produccion' | 'recepcion' | 'ventas'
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
      modalidad: 'integrante', // 'integrante' | 'independiente'
      disponibleKg: 100.00,
      enRevisionKg: 0.00,
      recibidaKg: 100.00,
      enAclaracionKg: 0.00,
      cosechas: [
        {
          id: 'PROD-0001',
          fecha: '05 nov 2026',
          tipo: 'Miel de abeja',
          apiario: 'Othón P. Blanco',
          kg: 100.00,
          disponibleKg: 100.00,
          evidencia: 'registro-cosecha-0001.jpg',
          notas: 'Producción propia registrada',
          estado: 'Disponible propio'
        }
      ],
      entregas: [
        {
          id: 'ENT-0001',
          fecha: '05 nov 2026',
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
      ]
    },
    organizacion: {
      nombre: 'Cooperativa Apícola del Mayab',
      acopioUbicacion: 'Othón P. Blanco, Quintana Roo',
      codigoInvitacion: 'INV-MAYAB-2026',
      entradasKg: 100.00,
      salidasKg: 20.00,
      perdidasKg: 0.00,
      bodegaKg: 80.00,
      comprometidoKg: 0.00,
      productoresVinculados: 2,
      lotesFormados: 1,
      lotePublicoActivo: true,
      productoresList: [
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
      ],
      lotesList: [
        {
          id: 'LOT-0001',
          producto: 'Miel de abeja',
          fecha: '05 nov 2026',
          procedencia: 'Othón P. Blanco',
          entradaKg: 100.00,
          salidaKg: 20.00,
          existenciaKg: 80.00,
          condicion: 'Disponible',
          publicadoQr: true,
          aportaciones: [
            { productorId: 'PR-001', productorNombre: 'Productor 01', entregaId: 'ENT-0001', fecha: '05 nov 2026', kg: 100.00 }
          ]
        }
      ],
      clientesList: [
        {
          id: 'CLI-0001',
          nombre: 'Comercializadora Regional del Sur',
          tipo: 'Comercio regional',
          contacto: 'compras@comercializadoraregional.mx',
          ciudad: 'Othón P. Blanco',
          pedidosActivos: 1,
          saldoPorCobrar: 1800.00
        }
      ],
      pedidosList: [
        {
          id: 'PED-0001',
          cliente: 'Comercializadora Regional del Sur',
          fechaEntrega: '2026-11-05',
          concepto: 'Miel de abeja',
          presentacion: '500 g',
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
      ],
      equipoList: [
        { nombre: 'Responsable de Operación', correo: 'operacion@cooperalote.mx', rol: 'Operación de organización', alcance: 'Productores, recepción, lotes e inventario', estado: 'Activo' },
        { nombre: 'Responsable Comercial', correo: 'comercial@cooperalote.mx', rol: 'Comercial', alcance: 'Clientes, pedidos, entregas y cobros', estado: 'Activo' },
        { nombre: 'Responsable de Revisión', correo: 'revision@cooperalote.mx', rol: 'Revisión', alcance: 'Evidencias, diferencias e historial', estado: 'Invitación pendiente' }
      ],
      evidenciasList: [
        {
          id: 'EVID-0001',
          archivo: 'comprobante-recepcion-0001.pdf',
          tipo: 'Comprobante de recepción',
          vinculo: 'ENT-0001',
          autor: 'Operación de organización',
          fecha: '05 nov 2026',
          estadoRevision: 'Revisado',
          privacidad: 'Privado (no visible en QR)'
        },
        {
          id: 'EVID-0002',
          archivo: 'revision-calidad-lote-0001.pdf',
          tipo: 'Registro de inspección',
          vinculo: 'LOT-0001',
          autor: 'Revisión',
          fecha: '05 nov 2026',
          estadoRevision: 'Pendiente de revisión',
          privacidad: 'Privado (no visible en QR)'
        }
      ],
      offlineQueue: [],
      recepcionesPendientes: [],
      recepcionesHistorial: [
        {
          id: 'ENT-0001',
          productor: 'Productor 01',
          productorId: 'PR-001',
          procedencia: 'Othón P. Blanco',
          fecha: '05 nov 2026',
          kgDeclarados: 100.00,
          kgBascula: 100.00,
          diferenciaKg: 0.00,
          motivoDiferencia: '',
          evidencia: 'comprobante-entrega-0001.pdf',
          estado: 'Recibida',
          ticket: 'COMP-0001'
        }
      ],
      salidasHistorial: [
        {
          id: 'SAL-0001',
          pedidoId: 'PED-0001',
          loteId: 'LOT-0001',
          cliente: 'Comercializadora Regional del Sur',
          fecha: '05 nov 2026',
          kg: 20.00,
          detalle: '40 unidades de 500 g · Lote LOT-0001'
        }
      ],
      historialEventos: [
        {
          fecha: '05 nov 2026 12:40',
          persona: 'Comercial',
          accion: 'Cobro registrado',
          objeto: 'PED-0001',
          motivo: 'Registro de cobro parcial recibido',
          cambio: 'Cobrado: $0.00 → $1,800.00 MXN (Saldo: $1,800.00 MXN)'
        },
        {
          fecha: '05 nov 2026 11:20',
          persona: 'Comercial',
          accion: 'Salida vinculada a pedido',
          objeto: 'SAL-0001 (LOT-0001)',
          motivo: 'Confirmación de entrega comercial PED-0001',
          cambio: 'Existencia física: 100.00 kg → 80.00 kg'
        },
        {
          fecha: '05 nov 2026 10:15',
          persona: 'Operación de organización',
          accion: 'Creación de lote',
          objeto: 'LOT-0001',
          motivo: 'Integración de entrega confirmada ENT-0001',
          cambio: 'Entrada a lote: 100.00 kg (Origen: PR-001)'
        },
        {
          fecha: '05 nov 2026 09:30',
          persona: 'Operación de organización',
          accion: 'Recepción confirmada',
          objeto: 'ENT-0001',
          motivo: 'Confirmación de entrega remitida por Productor 01',
          cambio: 'Declarado: 100.00 kg → Recibido: 100.00 kg'
        }
      ]
    }
  };

  /**
   * Devuelve el estado persistido.
   *
   * Cuando el puente de dominio esta disponible (index.html carga
   * src/app/bridge.js como modulo), el estado pasa por el repositorio: se migra a
   * la version vigente, se normaliza y queda sujeto a los invariantes. Sin el
   * puente se conserva el comportamiento anterior, de modo que el prototipo
   * sigue funcionando aunque los modulos ES no se carguen.
   */
  function getStore() {
    const repo = obtenerRepo();
    if (repo) {
      return repo.loadOrSeed(() => CooperaLote.domain.escenarios.demoInicial());
    }
    try {
      const saved = localStorage.getItem(STORE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.version === STORE_SCHEMA_VERSION) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error al leer store de localStorage', e);
    }
    const fresh = JSON.parse(JSON.stringify(INITIAL_STORE_DATA));
    saveStore(fresh);
    return fresh;
  }

  function saveStore(store) {
    const repo = obtenerRepo();
    if (repo) {
      repo.save(store);
      return;
    }
    try {
      localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.warn('Error al guardar store en localStorage', e);
    }
  }

  function obtenerRepo() {
    const dominio = CooperaLote.domain;
    return dominio && dominio.repo ? dominio.repo : null;
  }

  function generateFolio(type) {
    const store = getStore();
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.siguienteFolio === 'function') {
      const folio = dominio.siguienteFolio(store, type);
      saveStore(store);
      return folio;
    }

    if (!store.counters) {
      store.counters = { produccion: 2, entrega: 2, lote: 2, pedido: 2, salida: 2 };
    }
    let folio = '';
    if (type === 'cosecha' || type === 'produccion') {
      const num = store.counters.produccion++;
      folio = `PROD-${String(num).padStart(4, '0')}`;
    } else if (type === 'entrega') {
      const num = store.counters.entrega++;
      folio = `ENT-${String(num).padStart(4, '0')}`;
    } else if (type === 'lote') {
      const num = (store.counters.lote = (store.counters.lote || 2) + 1);
      folio = `LOT-${String(num).padStart(4, '0')}`;
    } else if (type === 'pedido') {
      const num = (store.counters.pedido = (store.counters.pedido || 2) + 1);
      folio = `PED-${String(num).padStart(4, '0')}`;
    } else if (type === 'salida') {
      const num = (store.counters.salida = (store.counters.salida || 2) + 1);
      folio = `SAL-${String(num).padStart(4, '0')}`;
    }
    saveStore(store);
    return folio;
  }

  /**
   * Inicia el estado de "Primera vez / Espacio sin vincular" exactamente como define
   * mockups/sistema.md §2 y §6 (A02-vacío-desktop-r3.png y P01-vacío-mobile-r2.png):
   * - El usuario ingresa en A01 y pasa a A02 sin espacios vinculados ni métricas inventadas.
   * - Desde A02 elige qué necesita hacer y puede "+ Crear espacio independiente" o "Revisar invitación".
   */
  function startFirstTimeFlow(emailInput) {
    const store = JSON.parse(JSON.stringify(INITIAL_STORE_DATA));
    const cleanEmail = (emailInput || '').trim() || 'nuevo.usuario@ejemplo.mx';
    const baseName = cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Productor 01';

    const repo = obtenerRepo();
    if (repo) {
      const sembrado = repo.reset(() => CooperaLote.domain.escenarios.primerIngreso(cleanEmail));
      sembrado.sesion.activa = true;
      saveStore(sembrado);
      return sembrado;
    }

    store.counters = { produccion: 1, entrega: 1, lote: 1, pedido: 1, salida: 1 };
    store.sesion = {
      activa: true,
      email: cleanEmail,
      nombre: baseName,
      orientacionInicial: 'produccion',
      tieneEspacioPropio: false,
      tieneOrganizacionVinculada: false
    };
    store.espaciosAdicionales = [];
    store.productor = {
      id: 'PR-001',
      nombre: baseName,
      email: cleanEmail,
      procedencia: 'Othón P. Blanco',
      espacioNombre: `Mi producción · ${baseName}`,
      modalidad: 'independiente',
      disponibleKg: 0.00,
      enRevisionKg: 0.00,
      recibidaKg: 0.00,
      enAclaracionKg: 0.00,
      cosechas: [],
      entregas: []
    };
    store.organizacion.entradasKg = 0.00;
    store.organizacion.salidasKg = 0.00;
    store.organizacion.perdidasKg = 0.00;
    store.organizacion.bodegaKg = 0.00;
    store.organizacion.comprometidoKg = 0.00;
    store.organizacion.lotesFormados = 0;
    store.organizacion.productoresList = [];
    store.organizacion.lotesList = [];
    store.organizacion.clientesList = [];
    store.organizacion.pedidosList = [];
    store.organizacion.recepcionesPendientes = [];
    store.organizacion.recepcionesHistorial = [];
    store.organizacion.salidasHistorial = [];
    store.organizacion.offlineQueue = [];
    store.organizacion.historialEventos = [];

    saveStore(store);
    return store;
  }

  function resetSimulation() {
    const repo = obtenerRepo();
    if (repo) {
      repo.reset(() => CooperaLote.domain.escenarios.casoBase());
    } else {
      localStorage.removeItem(STORE_STORAGE_KEY);
    }
    if (typeof CooperaLote.showToast === 'function') {
      CooperaLote.showToast('Recorrido restaurado al estado base (100 kg → 20 kg → 80 kg)');
    }
    if (typeof CooperaLote.renderCurrentScreen === 'function') {
      CooperaLote.renderCurrentScreen();
    }
  }

  CooperaLote.escapeHtml = escapeHtml;
  CooperaLote.STORE_STORAGE_KEY = STORE_STORAGE_KEY;
  CooperaLote.STORE_SCHEMA_VERSION = STORE_SCHEMA_VERSION;
  CooperaLote.INITIAL_STORE_DATA = INITIAL_STORE_DATA;
  CooperaLote.INITIAL_STORE = INITIAL_STORE_DATA;
  CooperaLote.getStore = getStore;
  CooperaLote.saveStore = saveStore;
  CooperaLote.generateFolio = generateFolio;
  CooperaLote.startFirstTimeFlow = startFirstTimeFlow;
  CooperaLote.resetSimulation = resetSimulation;
})(typeof window !== 'undefined' ? window : globalThis);
