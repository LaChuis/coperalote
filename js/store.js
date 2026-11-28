/**
 * CooperaLote - Almacén Central Reactivo (Store)
 * Manejo de LocalStorage, esquema de datos v5, persistencia y estado inicial.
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


  const STORE_STORAGE_KEY = 'cooperalote_simulation_store_v5';
  const STORE_SCHEMA_VERSION = 5;

  const INITIAL_STORE_DATA = {
    version: STORE_SCHEMA_VERSION,
    counters: {
      cosecha: 4,
      entrega: 16
    },
    productor: {
      nombre: 'Mateo Pech Chan',
      email: 'productor@cooperalote.mx',
      apiarioPrincipal: 'Apiario Principal · Sección San Juan',
      disponibleKg: 100.00,
      enRevisionKg: 0.00,
      recibidaKg: 100.00,
      enAclaracionKg: 0.00,
      cosechas: [
        {
          id: 'COS-2026-003',
          fecha: '04 nov 2026',
          tipo: 'Miel Multiflora Natural',
          apiario: 'Apiario Principal · Lote 4',
          kg: 100.00,
          disponibleKg: 100.00,
          humedad: 18.2,
          estado: 'Disponible en apiario'
        },
        {
          id: 'COS-2026-001',
          fecha: '28 oct 2026',
          tipo: 'Miel Multiflora Silvestre',
          apiario: 'Apiario Principal · Lote 2',
          kg: 100.00,
          disponibleKg: 0.00,
          humedad: 18.0,
          estado: 'Entregada a Cooperativa'
        }
      ],
      entregas: [
        {
          id: 'ENT-2026-015',
          fecha: '01 nov 2026',
          destino: 'Centro de Acopio Central',
          kgDeclarados: 100.00,
          kgBascula: 100.00,
          humedad: 18.0,
          bascula: 'Báscula de Piso Certificada 500kg (#02)',
          vehiculo: 'Transporte de carga · Placas YR-4821',
          notas: 'Tambores sellados con precinto de apiario',
          estado: 'Recibida completa',
          ticket: 'TCK-COOP-8821'
        }
      ]
    },
    organizacion: {
      nombre: 'Cooperativa Apícola Regional',
      acopioUbicacion: 'Centro de Acopio Central',
      bodegaKg: 80.00,
      comprometidoKg: 0.00,
      productoresVinculados: 24,
      lotesFormados: 3,
      productoresList: [
        { id: 'PROD-001', nombre: 'Mateo Pech Chan', ubicacion: 'Región Apícola Centro', aportacionKg: 100.00, estado: 'Cuenta vinculada' },
        { id: 'PROD-002', nombre: 'Rosalía Tun Balam', ubicacion: 'Valle de Dzidzilché', aportacionKg: 450.00, estado: 'Cuenta vinculada' },
        { id: 'PROD-003', nombre: 'Don Donaciano Canché', ubicacion: 'Monte Alto Sur', aportacionKg: 620.00, estado: 'Activo presencial' }
      ],
      clientesList: [
        { id: 'CLI-001', nombre: 'Boutique Orgánica Peninsular', tipo: 'Tienda Especializada', contacto: 'Lic. Mariana Solís', ciudad: 'Mérida', pedidosActivos: 1, saldoPorCobrar: 1800 },
        { id: 'CLI-002', nombre: 'Mieles del Mayab Exportación', tipo: 'Envasador Exportador', contacto: 'Ing. Carlos Navarrete', ciudad: 'Progreso', pedidosActivos: 0, saldoPorCobrar: 0 },
        { id: 'CLI-003', nombre: 'Cooperativa Echte Honig', tipo: 'Comprador Internacional', contacto: 'Hans Weber', ciudad: 'Hamburgo', pedidosActivos: 2, saldoPorCobrar: 0 }
      ],
      equipoList: [
        { nombre: 'Don Donaciano Pech', correo: 'donaciano@cooperalote.mx', rol: 'Jefe de Báscula y Acopio', alcance: 'Pesaje, recepción y certificados' },
        { nombre: 'Clara Canul', correo: 'clara.canul@cooperalote.mx', rol: 'Comercialización y Ventas', alcance: 'Contratos, pedidos y clientes' },
        { nombre: 'Ing. Calidad Mayab', correo: 'calidad@cooperalote.mx', rol: 'Inspector Sanitario', alcance: 'Análisis de laboratorio y lotes' }
      ],
      offlineQueue: [
        { id: 'BORR-091', tipo: 'Recepción en campo', detalle: '100.00 kg de Don Mateo', hora: 'Hoy, 09:15 AM', estado: 'En cola local' },
        { id: 'BORR-092', tipo: 'Cosecha Apiario 4', detalle: '50.00 kg Miel Tajonal', hora: 'Ayer, 05:40 PM', estado: 'En cola local' }
      ],
      recepcionesPendientes: [],
      recepcionesHistorial: [
        {
          id: 'ENT-2026-015',
          productor: 'Mateo Pech Chan (PROD-001)',
          fecha: '01 nov 2026',
          kgDeclarados: 100.00,
          kgBascula: 100.00,
          humedad: 18.0,
          bascula: 'Báscula de Piso Certificada 500kg (#02)',
          estado: 'Aceptada en bodega',
          ticket: 'TCK-COOP-8821'
        }
      ],
      salidasHistorial: [
        {
          id: 'SAL-2026-001',
          pedidoId: 'PED-2026-0042',
          cliente: 'Distribuidora y Envasadora Natural',
          fecha: '03 nov 2026',
          kg: 20.00,
          detalle: '40 frascos de 500 g · Lote LOT-2026-ORG-001'
        }
      ]
    }
  };

  function getStore() {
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
    try {
      localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.warn('Error al guardar store en localStorage', e);
    }
  }

  function generateFolio(type) {
    const store = getStore();
    if (!store.counters) store.counters = { cosecha: 4, entrega: 16 };
    let folio = '';
    if (type === 'cosecha') {
      const num = store.counters.cosecha++;
      folio = `COS-2026-${String(num).padStart(3, '0')}`;
    } else if (type === 'entrega') {
      const num = store.counters.entrega++;
      folio = `ENT-2026-${String(num).padStart(3, '0')}`;
    }
    saveStore(store);
    return folio;
  }

  function resetSimulation() {
    localStorage.removeItem(STORE_STORAGE_KEY);
    showToast('Datos de simulación reiniciados al estado original');
    renderCurrentScreen();
  }


  CooperaLote.escapeHtml = escapeHtml;
  CooperaLote.STORE_STORAGE_KEY = STORE_STORAGE_KEY;
  CooperaLote.STORE_SCHEMA_VERSION = STORE_SCHEMA_VERSION;
  CooperaLote.INITIAL_STORE_DATA = INITIAL_STORE_DATA;
  CooperaLote.INITIAL_STORE = INITIAL_STORE_DATA;
  CooperaLote.getStore = getStore;
  CooperaLote.saveStore = saveStore;
  CooperaLote.resetSimulation = resetSimulation;
})(typeof window !== 'undefined' ? window : globalThis);
