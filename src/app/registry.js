/**
 * CooperaLote - Registro unico de pantallas.
 *
 * Fuente unica de verdad para la navegacion. Antes esta informacion estaba
 * repartida en cuatro lugares (ROLE_NAV, ROLE_SIDEBAR_GROUPS, los titulos de las
 * 25 funciones renderizadoras y el contexto de Beely), y cada vez que se anadia
 * una pantalla habia que tocarlos todos.
 *
 * De este registro se derivan: el menu lateral, la barra superior, el breadcrumb,
 * la barra inferior movil, las hojas de pantalla y las guardas de rol.
 *
 * Los iconos se guardan por clave (no SVG) para que este modulo no dependa del
 * script legado; el adaptador resuelve la clave contra ICONS.
 */

export const ROL_ACCESO = 'acceso';
export const ROL_PRODUCTOR = 'productor';
export const ROL_ORGANIZACION = 'organizacion';
export const ROL_COMERCIAL = 'comercial';
export const ROL_REVISION = 'revision';
export const ROL_GESTION = 'gestion';
export const ROL_PUBLICO = 'publico';

/**
 * Permisos por tarea (sistema.md §6 G01). Una pantalla exige al menos uno.
 */
export const PERMISOS = {
  PRODUCCION_PROPIA: 'produccion.propia',
  ENTREGA: 'entrega.registrar',
  RECEPCION: 'recepcion.confirmar',
  INVENTARIO: 'inventario.consultar',
  PADRON: 'padron.gestionar',
  VENTAS: 'ventas.gestionar',
  COBRANZA: 'cobranza.registrar',
  TRAZABILIDAD: 'trazabilidad.publicar',
  REPORTES: 'reportes.exportar',
  AUDITORIA: 'auditoria.consultar',
  GESTION: 'gestion.equipo',
  CONSULTA_PUBLICA: 'consulta.publica'
};

const PANTALLAS = [
  {
    id: 'A01',
    rol: ROL_ACCESO,
    grupo: 'grp_portal',
    titulo: 'Entrar a CooperaLote',
    proposito: 'Inicio de sesión y registro',
    navTitulo: 'Entrar a CooperaLote',
    navDesc: 'Inicio de sesión',
    icono: 'lock',
    permisos: [PERMISOS.CONSULTA_PUBLICA]
  },
  {
    id: 'A02',
    rol: ROL_ACCESO,
    grupo: 'grp_portal',
    titulo: 'Elegir espacio de trabajo',
    proposito: 'Producción propia vs Organización',
    navTitulo: 'Elegir espacio de trabajo',
    navDesc: 'Selector de espacios',
    icono: 'compass',
    permisos: [PERMISOS.CONSULTA_PUBLICA]
  },

  {
    id: 'P01',
    rol: ROL_PRODUCTOR,
    grupo: 'grp_cosechas',
    titulo: 'Mi balance y resumen',
    proposito: 'Producción propia y tambores',
    navTitulo: 'Mi balance y cosechas',
    navDesc: 'Producción propia y tambores',
    icono: 'leaf',
    permisos: [PERMISOS.PRODUCCION_PROPIA]
  },
  {
    id: 'P02',
    rol: ROL_PRODUCTOR,
    grupo: 'grp_cosechas',
    titulo: 'Registrar nueva cosecha',
    proposito: 'Captura con refractómetro y colmenas',
    navTitulo: 'Registrar nueva cosecha',
    navDesc: 'Captura con refractómetro y colmenas',
    icono: 'package',
    permisos: [PERMISOS.PRODUCCION_PROPIA]
  },
  {
    id: 'P03',
    rol: ROL_PRODUCTOR,
    grupo: 'grp_entregas',
    titulo: 'Mis remisiones a báscula',
    proposito: 'Entregas a la organización',
    navTitulo: 'Preparar entrega a báscula',
    navDesc: 'Remisión y envío de tambores',
    icono: 'truck',
    permisos: [PERMISOS.ENTREGA]
  },
  {
    id: 'P04',
    rol: ROL_PRODUCTOR,
    grupo: 'grp_entregas',
    titulo: 'Archivo de comprobantes',
    proposito: 'Tickets y sellos oficiales',
    navTitulo: 'Comprobantes y recibos',
    navDesc: 'Tickets sellados con firma digital',
    icono: 'document',
    permisos: [PERMISOS.ENTREGA]
  },
  {
    id: 'C02',
    rol: ROL_PRODUCTOR,
    grupo: 'grp_dispositivo',
    titulo: 'Cola local offline',
    proposito: 'Registros pendientes de sincronizar',
    navTitulo: 'Registros pendientes',
    navDesc: 'Cola local en espera de señal',
    icono: 'clock',
    permisos: [PERMISOS.PRODUCCION_PROPIA]
  },

  {
    id: 'O01',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_acopio',
    titulo: 'Resumen operativo',
    proposito: 'Balance al corte y tareas',
    navTitulo: 'Resumen de acopio',
    navDesc: 'Bandeja de recepción y tareas activas',
    icono: 'chart',
    permisos: [PERMISOS.INVENTARIO, PERMISOS.RECEPCION]
  },
  {
    id: 'O02',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_acopio',
    titulo: 'Padrón de apicultores',
    proposito: 'Productores vinculados con registro en padrón',
    navTitulo: 'Padrón de apicultores',
    navDesc: 'Apicultores vinculados con registro en padrón',
    icono: 'users',
    permisos: [PERMISOS.PADRON]
  },
  {
    id: 'O03',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_acopio',
    titulo: 'Báscula de recepción',
    proposito: 'Pesaje directo en rampa de acopio',
    navTitulo: 'Báscula de recepción',
    navDesc: 'Pesaje directo en rampa de acopio',
    icono: 'scale',
    permisos: [PERMISOS.RECEPCION]
  },
  {
    id: 'O04',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_lotes',
    titulo: 'Lotes y trazabilidad',
    proposito: 'Composición y origen botánico',
    navTitulo: 'Lotes y trazabilidad',
    navDesc: 'Composición y origen botánico',
    icono: 'package',
    permisos: [PERMISOS.INVENTARIO, PERMISOS.TRAZABILIDAD]
  },
  {
    id: 'O05',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_lotes',
    titulo: 'Inventario Kardex',
    proposito: 'Tanques, tambores y mermas',
    navTitulo: 'Control de inventario (Kardex)',
    navDesc: 'Tanques, tambores y mermas',
    icono: 'tag',
    permisos: [PERMISOS.INVENTARIO]
  },
  {
    id: 'O06',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_lotes',
    titulo: 'Evidencias sanitarias',
    proposito: 'Análisis de laboratorio y sellos',
    navTitulo: 'Evidencias sanitarias',
    navDesc: 'Análisis de laboratorio y sellos',
    icono: 'paperclip',
    permisos: [PERMISOS.AUDITORIA]
  },
  {
    id: 'C03a',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_auditoria',
    titulo: 'Reportes y balances',
    proposito: 'Exportación a Excel y PDF',
    navTitulo: 'Reportes de acopio',
    navDesc: 'Exportación a Excel y PDF',
    icono: 'fileText',
    permisos: [PERMISOS.REPORTES]
  },
  {
    id: 'C03b',
    rol: ROL_ORGANIZACION,
    grupo: 'grp_auditoria',
    titulo: 'Historial inmutable',
    proposito: 'Bitácora criptográfica de pesadas',
    navTitulo: 'Bitácora inmutable',
    navDesc: 'Historial sellado de pesadas',
    icono: 'history',
    permisos: [PERMISOS.AUDITORIA]
  },

  {
    id: 'V01',
    rol: ROL_COMERCIAL,
    grupo: 'grp_ventas',
    titulo: 'Resumen comercial',
    proposito: 'Métricas de exportación y contratos',
    navTitulo: 'Resumen comercial',
    navDesc: 'Métricas de exportación y contratos',
    icono: 'briefcase',
    permisos: [PERMISOS.VENTAS]
  },
  {
    id: 'V02',
    rol: ROL_COMERCIAL,
    grupo: 'grp_ventas',
    titulo: 'Directorio de clientes',
    proposito: 'Envasadores y distribuidores',
    navTitulo: 'Directorio de compradores',
    navDesc: 'Envasadores y distribuidores',
    icono: 'handshake',
    permisos: [PERMISOS.VENTAS]
  },
  {
    id: 'V03',
    rol: ROL_COMERCIAL,
    grupo: 'grp_ventas',
    titulo: 'Pedidos en curso',
    proposito: 'Contratos y entregas pactadas',
    navTitulo: 'Pedidos en curso',
    navDesc: 'Contratos y entregas pactadas',
    icono: 'clipboard',
    permisos: [PERMISOS.VENTAS]
  },
  {
    id: 'V04',
    rol: ROL_COMERCIAL,
    grupo: 'grp_despachos',
    titulo: 'Levantar nuevo pedido',
    proposito: 'Asignación de lotes disponibles',
    navTitulo: 'Registrar nuevo pedido',
    navDesc: 'Asignación de lotes disponibles',
    icono: 'plus',
    permisos: [PERMISOS.VENTAS]
  },
  {
    id: 'V05',
    rol: ROL_COMERCIAL,
    grupo: 'grp_despachos',
    titulo: 'Preparar despacho físico',
    proposito: 'Salida de tambores de almacén',
    navTitulo: 'Despacho de tambores',
    navDesc: 'Salida física de almacén',
    icono: 'package',
    permisos: [PERMISOS.VENTAS]
  },
  {
    id: 'V06',
    rol: ROL_COMERCIAL,
    grupo: 'grp_despachos',
    titulo: 'Registrar pago / cobro',
    proposito: 'Conciliación bancaria y recibo',
    navTitulo: 'Cobranza y liquidaciones',
    navDesc: 'Conciliación y recibos de pago',
    icono: 'dollar',
    permisos: [PERMISOS.COBRANZA]
  },

  {
    id: 'G01',
    rol: ROL_GESTION,
    grupo: 'grp_seguridad',
    titulo: 'Equipo y permisos',
    proposito: 'Padrón de operadores y roles',
    navTitulo: 'Operadores y permisos',
    navDesc: 'Padrón de operadores y roles',
    icono: 'shield',
    permisos: [PERMISOS.GESTION]
  },
  {
    id: 'G02',
    rol: ROL_GESTION,
    grupo: 'grp_seguridad',
    titulo: 'Parámetros del sistema',
    proposito: 'Calibración de báscula y floraciones',
    navTitulo: 'Parámetros del sistema',
    navDesc: 'Calibración de báscula y floraciones',
    icono: 'settings',
    permisos: [PERMISOS.GESTION]
  },

  {
    id: 'C01b',
    rol: ROL_PUBLICO,
    grupo: 'grp_publico',
    titulo: 'Consulta pública QR',
    proposito: 'Escaneo de lote en frasco',
    navTitulo: 'Consulta pública QR',
    navDesc: 'Escaneo de lote en frasco',
    icono: 'search',
    permisos: [PERMISOS.CONSULTA_PUBLICA]
  },
  {
    id: 'C01a',
    // A diferencia de C01b (la vista que ve el comprador final, sin cuenta),
    // C01a es la pantalla de gestion que usa la organizacion para publicar o
    // retirar el QR (se llega aqui desde O04 "Compartir QR"). Antes compartia
    // ROL_PUBLICO con C01b, lo que le quitaba toda la barra y el sidebar a una
    // persona que si tenia sesion iniciada, dejandola sin boton para volver.
    rol: ROL_ORGANIZACION,
    grupo: 'grp_publico',
    titulo: 'Compartir lote',
    proposito: 'Elegir campos públicos',
    navTitulo: 'Compartir lote',
    navDesc: 'Elegir campos públicos',
    icono: 'link',
    permisos: [PERMISOS.TRAZABILIDAD]
  }
];

const ROLES = {
  [ROL_ACCESO]: {
    roleTitle: 'Acceso al Sistema',
    workspaceName: 'Portal de Ingreso',
    icono: 'lock',
    pantallaPorDefecto: 'A01'
  },
  [ROL_PRODUCTOR]: {
    roleTitle: 'Espacio Productor',
    workspaceName: 'Mi producción apícola',
    icono: 'leaf',
    pantallaPorDefecto: 'P01'
  },
  [ROL_ORGANIZACION]: {
    roleTitle: 'Operación Organización',
    workspaceName: 'Cooperativa Apícola del Mayab',
    icono: 'building',
    pantallaPorDefecto: 'O01'
  },
  [ROL_COMERCIAL]: {
    roleTitle: 'Área Comercial / Ventas',
    workspaceName: 'Ventas · Organización Mayab',
    icono: 'briefcase',
    pantallaPorDefecto: 'V01'
  },
  [ROL_REVISION]: {
    roleTitle: 'Revisión y Trazabilidad',
    workspaceName: 'Revisión · Organización Mayab',
    icono: 'paperclip',
    pantallaPorDefecto: 'O03',
    pantallasIds: ['O03', 'O04', 'O06', 'C03b']
  },
  [ROL_GESTION]: {
    roleTitle: 'Gestión y Configuración',
    workspaceName: 'Configuración · Mayab',
    icono: 'settings',
    pantallaPorDefecto: 'G01'
  },
  [ROL_PUBLICO]: {
    roleTitle: 'Consulta Pública QR',
    workspaceName: 'Vista del Consumidor',
    icono: 'search',
    pantallaPorDefecto: 'C01b'
  }
};

const GRUPOS = {
  grp_portal: { titulo: 'Acceso y Portal', icono: 'lock' },
  grp_cosechas: { titulo: 'Producción en Apiario', icono: 'leaf' },
  grp_entregas: { titulo: 'Entregas a Cooperativa', icono: 'truck' },
  grp_dispositivo: { titulo: 'Sincronización Offline', icono: 'clock' },
  grp_acopio: { titulo: 'Recepción y Báscula', icono: 'scale' },
  grp_lotes: { titulo: 'Lotes y Almacén', icono: 'package' },
  grp_auditoria: { titulo: 'Reportes y Cierres', icono: 'history' },
  grp_ventas: { titulo: 'Ventas y Clientes', icono: 'briefcase' },
  grp_despachos: { titulo: 'Despachos y Cobranza', icono: 'tag' },
  grp_seguridad: { titulo: 'Gobierno y Parámetros', icono: 'shield' },
  grp_publico: { titulo: 'Trazabilidad Pública', icono: 'search' }
};

const POR_ID = new Map(PANTALLAS.map((pantalla) => [pantalla.id, pantalla]));

export function getPantalla(id) {
  return POR_ID.get(id) || null;
}

export function todasLasPantallas() {
  return [...PANTALLAS];
}

export function pantallasDeRol(rol) {
  const config = ROLES[rol];
  if (config && Array.isArray(config.pantallasIds)) {
    return config.pantallasIds.map((id) => POR_ID.get(id)).filter(Boolean);
  }
  return PANTALLAS.filter((pantalla) => pantalla.rol === rol);
}

export function gruposDeRol(rol) {
  const ids = new Set(pantallasDeRol(rol).map((pantalla) => pantalla.grupo));
  return [...ids].map((id) => ({ id, ...GRUPOS[id] }));
}

export function pantallasDeGrupo(grupo, rol) {
  if (rol && ROLES[rol]?.pantallasIds) {
    const permitidas = new Set(ROLES[rol].pantallasIds);
    return PANTALLAS.filter((p) => p.grupo === grupo && permitidas.has(p.id));
  }
  return PANTALLAS.filter((pantalla) => pantalla.grupo === grupo);
}

export function configDeRol(rol) {
  return ROLES[rol] || null;
}

/**
 * Guarda de rol: una pantalla pertenece a un rol o a las pantallas asignadas a ese rol.
 */
export function esPantallaPermitida(rol, id) {
  const config = ROLES[rol];
  if (config && Array.isArray(config.pantallasIds)) {
    return config.pantallasIds.includes(id);
  }
  const pantalla = getPantalla(id);
  if (!pantalla) return false;
  return pantalla.rol === rol;
}

export function rolDePantalla(id) {
  const pantalla = getPantalla(id);
  return pantalla ? pantalla.rol : null;
}

export function rolesSecundariosDePantalla(id) {
  return Object.keys(ROLES).filter((rol) => {
    const config = ROLES[rol];
    return Array.isArray(config.pantallasIds) && config.pantallasIds.includes(id);
  });
}

/**
 * Adapta el registro a la forma que consume el nucleo legado (ROLE_NAV).
 * Se conserva el nombre de las propiedades para no romper las pantallas.
 */
export function paraRoleNav(resolverIcono) {
  const nav = {};
  for (const [rol, config] of Object.entries(ROLES)) {
    nav[rol] = {
      roleTitle: config.roleTitle,
      workspaceName: config.workspaceName,
      icon: resolverIcono(config.icono),
      defaultScreen: config.pantallaPorDefecto,
      items: pantallasDeRol(rol).map((pantalla) => ({
        id: pantalla.id,
        title: pantalla.titulo,
        icon: resolverIcono(pantalla.icono),
        desc: pantalla.proposito
      }))
    };
  }
  return nav;
}

/**
 * Adapta el registro a la forma de grupos del menu lateral (ROLE_SIDEBAR_GROUPS).
 */
export function paraSidebarGrupos(resolverIcono) {
  const grupos = {};
  for (const rol of Object.keys(ROLES)) {
    grupos[rol] = gruposDeRol(rol).map((grupo) => ({
      id: grupo.id,
      title: grupo.titulo,
      icon: resolverIcono(grupo.icono),
      items: pantallasDeGrupo(grupo.id, rol).map((pantalla) => ({
        id: pantalla.id,
        title: pantalla.navTitulo,
        desc: pantalla.navDesc
      }))
    }));
  }
  return grupos;
}
