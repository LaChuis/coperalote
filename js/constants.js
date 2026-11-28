/**
 * CooperaLote - Constantes del Sistema
 * Iconos SVG, mapas de navegación, grupos de menú lateral y mockups de referencia.
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};

  const ICONS = {
    leaf: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-9"/><path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"/></svg>`,
    building: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    briefcase: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    settings: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    search: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    lock: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    chart: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    users: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    scale: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><path d="M5 8h14"/><path d="M3 13l2-5 2 5a3 3 0 0 1-4 0z"/><path d="M17 13l2-5 2 5a3 3 0 0 1-4 0z"/><path d="M5 21h14"/></svg>`,
    package: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    tag: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    paperclip: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
    document: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    clock: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    handshake: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17l-5-5a2 2 0 0 1 0-2.83l2.83-2.83a2 2 0 0 1 2.83 0L14 8.5"/><path d="M13 7l5 5a2 2 0 0 1 0 2.83l-2.83 2.83a2 2 0 0 1-2.83 0L10 15.5"/></svg>`,
    clipboard: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>`,
    plus: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    dollar: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    shield: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    link: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    compass: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    check: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    alert: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    key: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m10.85 12.15 7.65-7.65a1.5 1.5 0 0 1 2.12 0l1.38 1.38a1.5 1.5 0 0 1 0 2.12l-7.65 7.65"/><path d="m15.5 7.5 2 2"/><path d="m13.5 9.5 2 2"/></svg>`,
    truck: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    phone: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    fileText: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    history: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/><path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5"/></svg>`
  };

  // ==========================================
  // ESTRUCTURA DE NAVEGACIÓN POR ROL
  // ==========================================
  const ROLE_NAV = {
    acceso: {
      roleTitle: 'Acceso al Sistema',
      workspaceName: 'Portal de Ingreso',
      icon: ICONS.lock,
      defaultScreen: 'A01',
      items: [
        { id: 'A01', title: 'Entrar a CooperaLote', icon: ICONS.lock, desc: 'Inicio de sesión y registro' },
        { id: 'A02', title: 'Elegir espacio de trabajo', icon: ICONS.compass, desc: 'Producción propia vs Organización' }
      ]
    },
    productor: {
      roleTitle: 'Espacio Productor',
      workspaceName: 'Mi producción apícola',
      icon: ICONS.leaf,
      defaultScreen: 'P01',
      items: [
        { id: 'P01', title: 'Mi balance y resumen', icon: ICONS.leaf, desc: 'Producción propia y tambores' },
        { id: 'P02', title: 'Registrar nueva cosecha', icon: ICONS.package, desc: 'Captura con refractómetro y colmenas' },
        { id: 'P03', title: 'Mis remisiones a báscula', icon: ICONS.truck, desc: 'Entregas a la organización' },
        { id: 'P04', title: 'Archivo de comprobantes', icon: ICONS.document, desc: 'Tickets y sellos oficiales' },
        { id: 'C02', title: 'Cola local offline', icon: ICONS.clock, desc: 'Registros pendientes de sincronizar' }
      ]
    },
    organizacion: {
      roleTitle: 'Operación Organización',
      workspaceName: 'Cooperativa Apícola del Mayab',
      icon: ICONS.building,
      defaultScreen: 'O01',
      items: [
        { id: 'O01', title: 'Resumen operativo', icon: ICONS.chart, desc: 'Balance al corte y tareas' },
        { id: 'O02', title: 'Padrón de apicultores', icon: ICONS.users, desc: 'Productores vinculados y certificados' },
        { id: 'O03', title: 'Báscula de recepción', icon: ICONS.scale, desc: 'Pesaje directo en rampa de acopio' },
        { id: 'O04', title: 'Lotes y trazabilidad', icon: ICONS.package, desc: 'Composición y origen botánico' },
        { id: 'O05', title: 'Inventario Kardex', icon: ICONS.tag, desc: 'Tanques, tambores y mermas' },
        { id: 'O06', title: 'Evidencias sanitarias', icon: ICONS.paperclip, desc: 'Análisis de laboratorio y sellos' },
        { id: 'C03a', title: 'Reportes y balances', icon: ICONS.fileText, desc: 'Exportación a Excel y PDF' },
        { id: 'C03b', title: 'Historial inmutable', icon: ICONS.history, desc: 'Bitácora criptográfica de pesadas' }
      ]
    },
    comercial: {
      roleTitle: 'Área Comercial / Ventas',
      workspaceName: 'Ventas · Organización Mayab',
      icon: ICONS.briefcase,
      defaultScreen: 'V01',
      items: [
        { id: 'V01', title: 'Resumen comercial', icon: ICONS.briefcase, desc: 'Métricas de exportación y contratos' },
        { id: 'V02', title: 'Directorio de clientes', icon: ICONS.handshake, desc: 'Envasadores y distribuidores' },
        { id: 'V03', title: 'Pedidos en curso', icon: ICONS.clipboard, desc: 'Contratos y entregas pactadas' },
        { id: 'V04', title: 'Levantar nuevo pedido', icon: ICONS.plus, desc: 'Asignación de lotes disponibles' },
        { id: 'V05', title: 'Preparar despacho físico', icon: ICONS.package, desc: 'Salida de tambores de almacén' },
        { id: 'V06', title: 'Registrar pago / cobro', icon: ICONS.dollar, desc: 'Conciliación bancaria y recibo' }
      ]
    },
    gestion: {
      roleTitle: 'Gestión y Configuración',
      workspaceName: 'Configuración · Mayab',
      icon: ICONS.settings,
      defaultScreen: 'G01',
      items: [
        { id: 'G01', title: 'Equipo y permisos', icon: ICONS.shield, desc: 'Padrón de operadores y roles' },
        { id: 'G02', title: 'Parámetros del sistema', icon: ICONS.settings, desc: 'Calibración de báscula y floraciones' }
      ]
    },
    publico: {
      roleTitle: 'Consulta Pública QR',
      workspaceName: 'Vista del Consumidor',
      icon: ICONS.search,
      defaultScreen: 'C01b',
      items: [
        { id: 'C01b', title: 'Consulta pública QR', icon: ICONS.search, desc: 'Escaneo de lote en frasco' },
        { id: 'C01a', title: 'Compartir lote', icon: ICONS.link, desc: 'Elegir campos públicos' }
      ]
    }
  };

  // Grupos Desplegables del Menú Lateral (Acordeones "Lateral y Drop")
  const ROLE_SIDEBAR_GROUPS = {
    acceso: [
      {
        id: 'grp_portal',
        title: 'Acceso y Portal',
        icon: ICONS.lock,
        items: [
          { id: 'A01', title: 'Entrar a CooperaLote', desc: 'Inicio de sesión' },
          { id: 'A02', title: 'Elegir espacio de trabajo', desc: 'Selector de espacios' }
        ]
      }
    ],
    productor: [
      {
        id: 'grp_cosechas',
        title: 'Producción en Apiario',
        icon: ICONS.leaf,
        items: [
          { id: 'P01', title: 'Mi balance y cosechas', desc: 'Producción propia y tambores' },
          { id: 'P02', title: 'Registrar nueva cosecha', desc: 'Captura con refractómetro y colmenas' }
        ]
      },
      {
        id: 'grp_entregas',
        title: 'Entregas a Cooperativa',
        icon: ICONS.truck,
        items: [
          { id: 'P03', title: 'Preparar entrega a báscula', desc: 'Remisión y envío de tambores' },
          { id: 'P04', title: 'Comprobantes y recibos', desc: 'Tickets sellados con firma digital' }
        ]
      },
      {
        id: 'grp_dispositivo',
        title: 'Sincronización Offline',
        icon: ICONS.clock,
        items: [
          { id: 'C02', title: 'Registros pendientes', desc: 'Cola local en espera de señal' }
        ]
      }
    ],
    organizacion: [
      {
        id: 'grp_acopio',
        title: 'Recepción y Báscula',
        icon: ICONS.scale,
        items: [
          { id: 'O01', title: 'Resumen de acopio', desc: 'Bandeja de recepción y tareas activas' },
          { id: 'O02', title: 'Padrón de apicultores', desc: 'Apicultores vinculados y certificados' },
          { id: 'O03', title: 'Báscula de recepción', desc: 'Pesaje directo en rampa de acopio' }
        ]
      },
      {
        id: 'grp_lotes',
        title: 'Lotes y Almacén',
        icon: ICONS.package,
        items: [
          { id: 'O04', title: 'Lotes y trazabilidad', desc: 'Composición y origen botánico' },
          { id: 'O05', title: 'Control de inventario (Kardex)', desc: 'Tanques, tambores y mermas' },
          { id: 'O06', title: 'Certificados sanitarios', desc: 'Análisis de laboratorio y sellos' }
        ]
      },
      {
        id: 'grp_auditoria',
        title: 'Reportes y Cierres',
        icon: ICONS.history,
        items: [
          { id: 'C03a', title: 'Reportes de acopio', desc: 'Exportación a Excel y PDF' },
          { id: 'C03b', title: 'Bitácora inmutable', desc: 'Historial sellado de pesadas' }
        ]
      }
    ],
    comercial: [
      {
        id: 'grp_ventas',
        title: 'Ventas y Clientes',
        icon: ICONS.briefcase,
        items: [
          { id: 'V01', title: 'Resumen comercial', desc: 'Métricas de exportación y contratos' },
          { id: 'V02', title: 'Directorio de compradores', desc: 'Envasadores y distribuidores' },
          { id: 'V03', title: 'Pedidos en curso', desc: 'Contratos y entregas pactadas' }
        ]
      },
      {
        id: 'grp_despachos',
        title: 'Despachos y Cobranza',
        icon: ICONS.tag,
        items: [
          { id: 'V04', title: 'Registrar nuevo pedido', desc: 'Asignación de lotes disponibles' },
          { id: 'V05', title: 'Despacho de tambores', desc: 'Salida física de almacén' },
          { id: 'V06', title: 'Cobranza y liquidaciones', desc: 'Conciliación y recibos de pago' }
        ]
      }
    ],
    gestion: [
      {
        id: 'grp_seguridad',
        title: 'Gobierno y Parámetros',
        icon: ICONS.shield,
        items: [
          { id: 'G01', title: 'Operadores y permisos', desc: 'Padrón de operadores y roles' },
          { id: 'G02', title: 'Parámetros del sistema', desc: 'Calibración de báscula y floraciones' }
        ]
      }
    ],
    publico: [
      {
        id: 'grp_publico',
        title: 'Trazabilidad Pública',
        icon: ICONS.search,
        items: [
          { id: 'C01b', title: 'Consulta pública QR', desc: 'Escaneo de lote en frasco' },
          { id: 'C01a', title: 'Compartir lote', desc: 'Elegir campos públicos' }
        ]
      }
    ]
  };

  // ==========================================

  CooperaLote.ICONS = ICONS;
  CooperaLote.ROLE_NAV = ROLE_NAV;
  CooperaLote.ROLE_SIDEBAR_GROUPS = ROLE_SIDEBAR_GROUPS;
})(typeof window !== 'undefined' ? window : globalThis);
