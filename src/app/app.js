import { CooperaLote } from '../core/global.js';
import { ICONS } from '../core/icons.js';
import { escapeHtml } from '../core/html.js';
import { getStore } from '../data/estado.js';
import { beelyTour } from '../ui/tour.js';
import { transicionarEspacio } from '../ui/transicion-panal.js';
import * as registro from './registry.js';
import { RENDERIZADORES as SCREEN_RENDERERS } from './renderizadores.js';
import { avisoEstado } from '../ui/componentes.js';

const icono = (clave) => ICONS[clave];
const ROLE_NAV = registro.paraRoleNav((clave) => ICONS[clave] || '');
const ROLE_SIDEBAR_GROUPS = registro.paraSidebarGrupos((clave) => ICONS[clave] || '');

const showToast = (m, e) => CooperaLote.showToast(m, e);
const toggleMobileSheet = (f) => CooperaLote.toggleMobileSheet?.(f);

const appState = {
  currentRole: 'acceso',
  currentScreen: 'A01',
  currentVariant: 'principal',
  florFilter: 'todas'
};
CooperaLote.appState = appState;

export function setRole(roleKey, animate = true) {
  if (!ROLE_NAV[roleKey]) return;
  const isDifferentRole = appState.currentRole !== roleKey;
  const targetScreen = ROLE_NAV[roleKey].defaultScreen;
  const ejecutarCambio = () => {
    appState.currentRole = roleKey;
    appState.currentScreen = targetScreen;
    renderCurrentScreen();
  };
  if (isDifferentRole && animate && typeof document !== 'undefined' && document.body) {
    transicionarEspacio(ejecutarCambio);
  } else {
    ejecutarCambio();
  }
}

export function setVariant(variant) {
  appState.currentVariant = variant;
  renderCurrentScreen();
}

export function toggleSidebarGroup(groupId) {
  const grp = document.getElementById(groupId);
  if (grp) {
    grp.classList.toggle('is-open');
  }
}

export function toggleQuickActionDrop(force) {
  const menu = document.getElementById('quickActionDropMenu');
  const container = document.getElementById('quickActionDropContainer');
  if (!menu) return;
  const isOpen = menu.classList.contains('is-open');
  const target = typeof force === 'boolean' ? force : !isOpen;
  if (target) {
    menu.classList.add('is-open');
    container?.classList.add('is-open');
  } else {
    menu.classList.remove('is-open');
    container?.classList.remove('is-open');
  }
}

export function toggleP01ActionDrop(force) {
  const menu = document.getElementById('p01ActionDropMenu');
  const container = document.getElementById('p01ActionDropContainer');
  if (!menu) return;
  const isOpen = menu.classList.contains('is-open');
  const target = typeof force === 'boolean' ? force : !isOpen;
  if (target) {
    menu.classList.add('is-open');
    container?.classList.add('is-open');
  } else {
    menu.classList.remove('is-open');
    container?.classList.remove('is-open');
  }
}

export function toggleFilterDrop(force) {
  const menu = document.getElementById('filterFlorDropMenu');
  const container = document.getElementById('filterFlorDropContainer');
  if (!menu) return;
  const isOpen = menu.classList.contains('is-open');
  const target = typeof force === 'boolean' ? force : !isOpen;
  if (target) {
    menu.classList.add('is-open');
    container?.classList.add('is-open');
  } else {
    menu.classList.remove('is-open');
    container?.classList.remove('is-open');
  }
}

export function applyFlorFilter(tipo) {
  appState.florFilter = tipo;
  toggleFilterDrop(false);
  renderCurrentScreen();
  const lbl = document.getElementById('currentFilterLabel');
  if (lbl) {
    const mapNames = {
      todas: 'Floración: Todas',
      tajonal: 'Floración: Tajonal',
      dzidzilche: 'Floración: Dzidzilché',
      enredadera: 'Floración: Enredaderas'
    };
    lbl.textContent = mapNames[tipo] || 'Floración: Todas';
  }
  showToast(tipo === 'todas' ? 'Mostrando todas las floraciones' : `Filtrado por: ${tipo}`);
}

export function renderSidebar() {
  const container = document.getElementById('sidebarNavGroups');
  if (!container) return;

  const roleGroups = ROLE_SIDEBAR_GROUPS[appState.currentRole] || ROLE_SIDEBAR_GROUPS.productor;
  const roleConfig = ROLE_NAV[appState.currentRole] || ROLE_NAV.productor;

  // Actualizar datos de espacio en la cabecera del sidebar
  const spaceLabel = document.getElementById('navbarSpaceLabel');
  const sidebarRoleLabel = document.getElementById('sidebarRoleLabel');
  if (spaceLabel) spaceLabel.textContent = roleConfig.workspaceName;
  if (sidebarRoleLabel) sidebarRoleLabel.textContent = roleConfig.roleTitle;

  container.innerHTML = roleGroups.map(group => {
    const containsActive = group.items.some(item => item.id === appState.currentScreen);
    // Por defecto el grupo que contiene la pantalla activa se abre, o el primer grupo
    const isOpen = containsActive || group.id === 'grp_cosechas' || group.id === 'grp_acopio' || group.id === 'grp_ventas';

    return `
      <div class="sidebar-nav-group ${isOpen ? 'is-open' : ''}" id="${group.id}">
        <div class="sidebar-group-header" data-action="toggle-sidebar-group" data-id="${group.id}">
          <div class="sidebar-group-left">
            <span class="sidebar-group-icon">${group.icon}</span>
            <span class="sidebar-group-title">${escapeHtml(group.title)}</span>
          </div>
          <svg class="sidebar-group-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
        <div class="sidebar-group-items">
          ${group.items.map(item => `
            <a class="sidebar-item-link ${item.id === appState.currentScreen ? 'active' : ''}" data-action="navigate-to" data-target="${item.id}">
              <span>${escapeHtml(item.title)}</span>
            </a>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

export function renderMobileNav() {
  const roleConfig = ROLE_NAV[appState.currentRole] || ROLE_NAV.productor;
  const mobileBottomNav = document.getElementById('mobileBottomNav');
  if (!mobileBottomNav) return;

  mobileBottomNav.innerHTML = '';
  const mainItems = roleConfig.items.slice(0, 3);

  mainItems.forEach(item => {
    const isActive = item.id === appState.currentScreen;
    const btn = document.createElement('button');
    btn.className = `mobile-nav-btn ${isActive ? 'active' : ''}`;
    btn.innerHTML = `
      <div class="mobile-nav-inner">
        <span class="mobile-nav-icon">${item.icon}</span>
        <span class="mobile-nav-text">${escapeHtml(item.title)}</span>
      </div>
    `;
    btn.addEventListener('click', () => navigateTo(item.id));
    mobileBottomNav.appendChild(btn);
  });

  const moreBtn = document.createElement('button');
  moreBtn.className = 'mobile-nav-btn';
  moreBtn.innerHTML = `
    <div class="mobile-nav-inner">
      <span class="mobile-nav-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="2"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="19" cy="12" r="2"/>
        </svg>
      </span>
      <span class="mobile-nav-text">Más</span>
    </div>
  `;
  moreBtn.addEventListener('click', () => {
    toggleMobileSheet(true);
  });
  mobileBottomNav.appendChild(moreBtn);
}

export function updateAppNavbar() {
  const backBtn = document.getElementById('navbarBackBtn');
  if (backBtn) backBtn.style.display = puedeVolverAtras() ? 'inline-flex' : 'none';

  const spaceLabel = document.getElementById('navbarSpaceLabel');
  const spaceIcon = document.getElementById('navbarSpaceIcon');
  const userAvatar = document.getElementById('navbarUserAvatar');
  const userName = document.getElementById('navbarUserName');
  const userSub = document.getElementById('navbarUserSub');
  const userMenuName = document.getElementById('userMenuName');
  const userMenuEmail = document.getElementById('userMenuEmail');
  const userMenuRole = document.getElementById('userMenuRole');
  const spaceRoleLabel = document.getElementById('sidebarRoleLabel');
  const statusText = document.getElementById('navbarStatusText');
  const topbarSpace = document.getElementById('topbarBreadcrumbSpace');
  const topbarScreen = document.getElementById('topbarBreadcrumbScreen');
  const syncDot = document.getElementById('syncDot');
  const syncText = document.getElementById('syncText');

  const roleConfig = ROLE_NAV[appState.currentRole] || ROLE_NAV.productor;
  const currentItem = roleConfig.items.find(i => i.id === appState.currentScreen);

  const appMainWrapper = document.getElementById('appMainWrapper');
  if (appMainWrapper) {
    appMainWrapper.dataset.role = appState.currentRole;
  }

  const spaceCardEl = document.querySelector('.sidebar-space-card');

  if (topbarSpace) {
    if (appState.currentRole === 'productor') {
      topbarSpace.innerHTML = '<span style="background: rgba(15,61,48,0.1); color: #0F3D30; padding: 2px 8px; border-radius: 980px; font-size: 11px; font-weight: 800; margin-right: 6px;">🐝 APIARIO</span> Mi producción';
    } else if (appState.currentRole === 'organizacion') {
      topbarSpace.innerHTML = '<span style="background: rgba(16,76,61,0.18); color: #07221A; padding: 2px 8px; border-radius: 980px; font-size: 11px; font-weight: 800; margin-right: 6px;">⚖️ BÁSCULA & ACOPIO</span> Centro de Acopio';
    } else if (appState.currentRole === 'comercial') {
      topbarSpace.innerHTML = '<span style="background: rgba(224,135,0,0.18); color: #8A5800; padding: 2px 8px; border-radius: 980px; font-size: 11px; font-weight: 800; margin-right: 6px;">💼 COMERCIAL</span> Área Comercial';
    } else {
      topbarSpace.textContent = roleConfig.roleTitle;
    }
  }

  if (topbarScreen) {
    topbarScreen.textContent = currentItem ? currentItem.title : '';
  }

  if (syncText && syncDot) {
    if (appState.currentVariant === 'offline') {
      syncText.textContent = 'Sin conexión (Offline)';
      syncDot.style.background = '#F59E0B';
    } else if (CooperaLote.dbEngine === 'mysql') {
      syncText.textContent = 'En línea · Base MySQL activa';
      syncDot.style.background = '#10B981';
    } else {
      syncText.textContent = 'En línea · Datos al día';
      syncDot.style.background = '#10B981';
    }
  }

  if (statusText) {
    statusText.textContent = appState.currentVariant === 'offline' ? 'Sin conexión' : 'En línea';
  }

  const store = getStore();
  const prod = store.productor || {};
  const org = store.organizacion || {};

  const dropProdName = document.getElementById('navDropdownProdName');
  const dropOrgName = document.getElementById('navDropdownOrgName');
  const dropComName = document.getElementById('navDropdownComName');
  if (dropProdName) dropProdName.textContent = prod.nombre || 'Productor Apícola';
  if (dropOrgName) dropOrgName.textContent = org.nombre || 'Cooperativa Apícola del Mayab';
  if (dropComName) dropComName.textContent = `${org.nombre || 'Cooperativa'} · Comercial`;

  // El selector de espacio del sidebar es estatico en index.html y lista los
  // cuatro espacios siempre: aqui se oculta cada boton que la sesion real no
  // tiene permitido, para que no sea una puerta trasera a otros roles.
  const sesion = store.sesion || {};
  const visibilidadDropdown = {
    navDropdownProductor: !!sesion.tieneEspacioPropio,
    navDropdownOrganizacion: !!sesion.tieneOrganizacionVinculada,
    navDropdownComercial: !!sesion.tieneEspacioComercial,
    navDropdownRevision: !!sesion.tieneOrganizacionVinculada
  };
  for (const [id, visible] of Object.entries(visibilidadDropdown)) {
    const boton = document.getElementById(id);
    if (boton) boton.style.display = visible ? '' : 'none';
  }

  if (appState.currentRole === 'productor') {
    const pName = prod.nombre || 'Mateo Pech Chan';
    const shortName = pName.split(' ')[0] + (pName.split(' ')[1] ? ' ' + pName.split(' ')[1] : '');
    const initials = pName.split(' ').map(n => n[0]).slice(0, 2).join('');
    if (spaceLabel) spaceLabel.textContent = `Mi producción · ${shortName}`;
    if (spaceRoleLabel) spaceRoleLabel.textContent = 'Espacio Apicultor Familiar';
    if (spaceIcon) {
      spaceIcon.innerHTML = icono('leaf');
      spaceIcon.style.background = '#FFFDF5';
      spaceIcon.style.color = '#0F3D30';
    }
    if (spaceCardEl) {
      spaceCardEl.style.borderColor = 'rgba(229, 195, 101, 0.8)';
      spaceCardEl.style.background = 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF5 100%)';
    }
    if (userAvatar) userAvatar.textContent = initials || 'MP';
    if (userName) userName.textContent = shortName;
    if (userSub) userSub.textContent = 'Productor activo';
    if (userMenuName) userMenuName.textContent = pName;
    if (userMenuEmail) userMenuEmail.textContent = prod.email || 'productor@cooperalote.mx';
    if (userMenuRole) userMenuRole.textContent = `Productor · ${prod.apiarioPrincipal || 'Apiario Registrado'}`;
  } else if (appState.currentRole === 'organizacion') {
    const orgName = org.nombre || 'Organización Cooperativa';
    const eqLead = org.equipoList?.[0] || { nombre: 'Don Donaciano Pech', correo: 'acopio@cooperalote.mx', rol: 'Jefe de Báscula' };
    if (spaceLabel) spaceLabel.textContent = orgName;
    if (spaceRoleLabel) spaceRoleLabel.textContent = 'Nave de Acopio y Báscula';
    if (spaceIcon) {
      spaceIcon.innerHTML = icono('building');
      spaceIcon.style.background = '#0F3D30';
      spaceIcon.style.color = '#00E676';
    }
    if (spaceCardEl) {
      spaceCardEl.style.borderColor = '#165343';
      spaceCardEl.style.background = 'linear-gradient(135deg, #FFFFFF 0%, #F0F9F6 100%)';
    }
    if (userAvatar) userAvatar.textContent = 'BA';
    if (userName) userName.textContent = 'Báscula y Rampa';
    if (userSub) userSub.textContent = 'Operación en turno';
    if (userMenuName) userMenuName.textContent = eqLead.nombre;
    if (userMenuEmail) userMenuEmail.textContent = eqLead.correo;
    if (userMenuRole) userMenuRole.textContent = eqLead.rol;
  } else if (appState.currentRole === 'comercial') {
    const eqSales = org.equipoList?.[1] || { nombre: 'Clara Canul', correo: 'ventas@cooperalote.mx', rol: 'Comercialización' };
    if (spaceLabel) spaceLabel.textContent = `Ventas · ${org.nombre || 'Cooperativa'}`;
    if (spaceRoleLabel) spaceRoleLabel.textContent = 'Mesa Comercial y Ventas';
    if (spaceIcon) {
      spaceIcon.innerHTML = icono('briefcase');
      spaceIcon.style.background = '#4A3510';
      spaceIcon.style.color = '#E5C365';
    }
    if (spaceCardEl) {
      spaceCardEl.style.borderColor = '#E08700';
      spaceCardEl.style.background = 'linear-gradient(135deg, #FFFFFF 0%, #FFF9EE 100%)';
    }
    if (userAvatar) userAvatar.textContent = 'VT';
    if (userName) userName.textContent = 'Comercialización';
    if (userSub) userSub.textContent = 'Contratos y clientes';
    if (userMenuName) userMenuName.textContent = eqSales.nombre;
    if (userMenuEmail) userMenuEmail.textContent = eqSales.correo;
    if (userMenuRole) userMenuRole.textContent = eqSales.rol;
  } else if (appState.currentRole === 'revision') {
    if (spaceLabel) spaceLabel.textContent = `Revisión · ${org.nombre || 'Cooperativa'}`;
    if (spaceRoleLabel) spaceRoleLabel.textContent = 'Revisión y Trazabilidad';
    if (spaceIcon) spaceIcon.innerHTML = icono('paperclip');
    if (userAvatar) userAvatar.textContent = 'RV';
    if (userName) userName.textContent = 'Revisión';
    if (userSub) userSub.textContent = 'Diferencias y evidencias';
    if (userMenuName) userMenuName.textContent = 'Responsable de Revisión';
    if (userMenuEmail) userMenuEmail.textContent = 'revision@cooperalote.mx';
    if (userMenuRole) userMenuRole.textContent = 'Revisión documental y trazabilidad';
  } else if (appState.currentRole === 'gestion') {
    if (spaceLabel) spaceLabel.textContent = `Gestión · ${org.nombre || 'Cooperativa'}`;
    if (spaceRoleLabel) spaceRoleLabel.textContent = 'Administración';
    if (spaceIcon) spaceIcon.innerHTML = icono('settings');
    if (userAvatar) userAvatar.textContent = 'AD';
    if (userName) userName.textContent = 'Administración';
    if (userSub) userSub.textContent = 'Permisos y espacio';
    if (userMenuName) userMenuName.textContent = 'Administrador General';
    if (userMenuEmail) userMenuEmail.textContent = 'admin@cooperalote.mx';
    if (userMenuRole) userMenuRole.textContent = 'Administrador de Espacio';
  }

  // Actualización Dinámica del Botón de Acción Rápida de Cabecera según el Rol Activo
  const actionLabel = document.getElementById('topbarActionLabel');
  const actionHeader = document.getElementById('topbarActionHeader');
  const actionItems = document.getElementById('topbarActionItems');

  if (actionLabel && actionHeader && actionItems) {
    if (appState.currentRole === 'productor') {
      actionLabel.textContent = 'Registrar Cosecha';
      actionHeader.textContent = 'Acciones de Producción';
      actionItems.innerHTML = `
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="P02" data-close="quick-action">
          ${icono('leaf')}
          <span>Registrar nueva cosecha</span>
        </button>
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="P03" data-close="quick-action">
          ${icono('truck')}
          <span>Preparar entrega a báscula</span>
        </button>
        <div style="border-top: 1px solid var(--cera-border); margin: 4px 0;"></div>
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="P04" data-close="quick-action">
          ${icono('document')}
          <span>Ver comprobantes de entrega</span>
        </button>
      `;
    } else if (appState.currentRole === 'organizacion') {
      actionLabel.textContent = 'Recibir Entrega';
      actionHeader.textContent = 'Acciones de Acopio';
      actionItems.innerHTML = `
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="O03" data-close="quick-action">
          ${icono('scale')}
          <span>Pesar y recibir lote en báscula</span>
        </button>
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="O04" data-close="quick-action">
          ${icono('package')}
          <span>Formar lote de acopio</span>
        </button>
        <div style="border-top: 1px solid var(--cera-border); margin: 4px 0;"></div>
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="O02" data-close="quick-action">
          ${icono('users')}
          <span>Ver padrón de apicultores</span>
        </button>
      `;
    } else if (appState.currentRole === 'comercial') {
      actionLabel.textContent = 'Nuevo Pedido';
      actionHeader.textContent = 'Acciones Comerciales';
      actionItems.innerHTML = `
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="V03" data-close="quick-action">
          ${icono('briefcase')}
          <span>Registrar contrato de venta</span>
        </button>
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="V05" data-close="quick-action">
          ${icono('package')}
          <span>Consultar inventario disponible</span>
        </button>
        <div style="border-top: 1px solid var(--cera-border); margin: 4px 0;"></div>
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="V02" data-close="quick-action">
          ${icono('users')}
          <span>Directorio de compradores</span>
        </button>
      `;
    } else {
      actionLabel.textContent = 'Acción Rápida';
      actionHeader.textContent = 'Acciones directas';
      actionItems.innerHTML = `
        <button type="button" class="drop-menu-item" data-action="navigate-to" data-target="A02" data-close="quick-action">
          ${icono('building')}
          <span>Mis espacios de trabajo</span>
        </button>
      `;
    }
  }
}

export function renderCurrentScreen() {
  const stage = document.getElementById('viewContainer');
  const screenTitle = document.getElementById('currentScreenTitle');
  const screenCode = document.getElementById('currentScreenCode');
  const screenPurpose = document.getElementById('currentScreenPurpose');

  const isAcceso = appState.currentScreen === 'A01' || appState.currentScreen === 'A02';
  // Solo C01b es la vista real sin sesion (la que ve un comprador externo al
  // escanear el QR). C01a es gestion de la organizacion y si lleva barra y
  // sidebar normales -antes compartian ROL_PUBLICO y C01a se quedaba sin
  // ningun boton para volver.
  const isPublico = appState.currentScreen === 'C01b';

  // Manejo de Layout por Clases en Body (Cero estilos inline clobbering)
  document.body.classList.remove('view-auth', 'view-workspace', 'view-public');
  if (isAcceso) {
    document.body.classList.add('view-auth');
  } else if (isPublico) {
    document.body.classList.add('view-public');
  } else {
    document.body.classList.add('view-workspace');
  }

  // Limpiar estilos inline remanentes
  const mainStage = document.querySelector('.main-stage');
  const viewportWrapper = document.getElementById('viewportWrapper');
  if (mainStage) {
    mainStage.style.marginLeft = '';
    mainStage.style.marginTop = '';
    mainStage.style.padding = '';
    mainStage.style.width = '';
    mainStage.style.minHeight = '';
  }
  if (viewportWrapper) {
    viewportWrapper.style.maxWidth = '';
    viewportWrapper.style.margin = '';
    viewportWrapper.style.padding = '';
  }

  if (!isAcceso && !isPublico) {
    updateAppNavbar();
    renderSidebar();
  }

  const renderer = (CooperaLote.SCREEN_RENDERERS || {})[appState.currentScreen];
  
  // Obtener metadatos
  let currentItem = null;
  for (const r in ROLE_NAV) {
    const found = ROLE_NAV[r].items.find(i => i.id === appState.currentScreen);
    if (found) { currentItem = found; break; }
  }

  if (screenTitle && currentItem) screenTitle.textContent = currentItem.title;
  if (screenCode) screenCode.style.display = 'none';
  if (screenPurpose && currentItem) screenPurpose.textContent = currentItem.desc;

  if (stage && renderer) {
    const bloqueantes = ['cargando', 'sin-coincidencias', 'sin-conexion-sin-copia', 'falta-permiso', 'sesion-vencida'];
    if (bloqueantes.includes(appState.currentVariant)) {
      stage.innerHTML = avisoEstado(appState.currentVariant);
    } else {
      const franja = appState.currentVariant === 'error-carga' ? avisoEstado('error-carga') : '';
      stage.innerHTML = franja + renderer(appState.currentVariant);
    }
  } else if (stage) {
    stage.innerHTML = `
      <div class="card" style="padding: 40px; text-align: center;">
        <h3 style="font-family: var(--font-display); color: var(--jade-selva);">Módulo en preparación</h3>
        <p style="color: var(--muted); margin-top: 8px;">Esta sección estará disponible en el próximo despliegue del sistema.</p>
      </div>
    `;
  }

  renderSidebar();
  renderMobileNav();

  // Actualizar contexto y pasos guiados de Beely para la pantalla activa
  if (typeof CooperaLote.updateBeelinContext === 'function') {
    CooperaLote.updateBeelinContext(appState.currentScreen);
  }

  // Activar tour automático con Beely si es la primera vez que ingresa a P01, O01 o V01
  if (['P01', 'O01', 'V01'].includes(appState.currentScreen)) {
    setTimeout(() => {
      beelyTour.iniciar(appState.currentScreen, false);
    }, 600);
  }
}

/**
 * Pila de pantallas visitadas, para el boton "Atras" de la barra superior.
 * La app nunca usa el historial real del navegador (navigateTo no llama a
 * pushState), asi que el boton "atras" del navegador no sirve para navegar
 * dentro de la aplicacion -esta pila es la unica forma de volver.
 */
const historialPantallas = [];

export function puedeVolverAtras() {
  return historialPantallas.length > 0;
}

export function volverAtras() {
  const anterior = historialPantallas.pop();
  if (anterior) navigateTo(anterior, { fromBack: true });
}

/**
 * Se llama al iniciar o cerrar sesion: el historial de un rol no debe
 * filtrarse a la siguiente cuenta que entre en el mismo dispositivo.
 */
export function reiniciarHistorialNavegacion() {
  historialPantallas.length = 0;
}

export function navigateTo(screenId, { fromBack = false, animate = true, explicitRole = null } = {}) {
  const previousScreen = appState.currentScreen;
  const previousRole = appState.currentRole;

  if (!fromBack && previousScreen && previousScreen !== screenId) {
    historialPantallas.push(previousScreen);
  }

  // Determinar rol objetivo
  let targetRole = explicitRole || previousRole;
  const actualConfig = ROLE_NAV[previousRole];
  const permitidaEnActual = actualConfig && actualConfig.items.some(i => i.id === screenId);
  if (!permitidaEnActual && !explicitRole) {
    for (const roleKey in ROLE_NAV) {
      if (ROLE_NAV[roleKey].items.some(i => i.id === screenId)) {
        targetRole = roleKey;
        break;
      }
    }
  }

  // La animación de panal solo debe ocurrir al cambiar de espacio de trabajo o al entrar/salir de "Mis Espacios" (A02) / Login (A01)
  const esCambioDeEspacio = (previousScreen !== screenId || targetRole !== previousRole) && (
    targetRole !== previousRole ||
    screenId === 'A02' ||
    previousScreen === 'A02' ||
    screenId === 'A01' ||
    previousScreen === 'A01'
  );

  const ejecutarCambio = () => {
    appState.currentScreen = screenId;
    if (targetRole && targetRole !== appState.currentRole) {
      appState.currentRole = targetRole;
    }

    renderCurrentScreen();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (esCambioDeEspacio && animate && typeof document !== 'undefined' && document.body) {
    transicionarEspacio(ejecutarCambio);
  } else {
    ejecutarCambio();
  }
}

export function init() {
  /**
   * La burbuja de Beely es fija en la esquina inferior derecha y se superpone
   * a los botones de accion de los formularios. Cuando el usuario empieza a
   * trabajar en la pantalla, la burbuja se retira para no interceptar el clic.
   * Vuelve a aparecer en el siguiente cambio de pantalla.
   */
  function apartarAsistente() {
    const bubble = document.getElementById('beelinSpeechBubble');
    if (bubble) bubble.style.display = 'none';
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest && e.target.closest('#viewContainer, .viewport-wrapper')) {
        apartarAsistente();
      }
    },
    true
  );
  document.addEventListener('focusin', (e) => {
    if (e.target.matches && e.target.matches('input, select, textarea')) {
      apartarAsistente();
    }
  });

  // Los eventos de la interfaz se atienden por delegacion en
  // src/app/delegation.js: un solo escucha por tipo de evento y un contrato
  // de acciones declarado en data-action.

  // Leer parámetros de URL si existen y garantizar inicio ordenado en A01
  try {
    const urlParams = typeof URLSearchParams !== 'undefined' ? new URLSearchParams(window.location.search) : { get: () => null };
    const isEmbed = urlParams.get('embed') === '1' || urlParams.get('embed') === 'true';

    if (isEmbed) {
      document.body.classList.add('is-embedded');
      const screenParam = urlParams.get('screen');
      if (screenParam && SCREEN_RENDERERS[screenParam]) {
        appState.currentScreen = screenParam;
        for (const roleKey in ROLE_NAV) {
          if (ROLE_NAV[roleKey].items.some(i => i.id === screenParam)) {
            appState.currentRole = roleKey;
            break;
          }
        }
      }
    } else {
      // En acceso normal al sistema, iniciar SIEMPRE en A01 (Login)
      // El flujo ordenado estricto es: 1. A01 (Login) -> 2. A02 (Elegir espacio) -> 3. Dashboard del espacio (P01/O01/V01)
      appState.currentRole = 'acceso';
      appState.currentScreen = 'A01';

      // Limpiar parámetros residuales de la barra de navegación para evitar saltos a otras vistas
      if (window.location.search && !window.location.search.includes('embed=')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  } catch (e) {
    console.warn('Error al leer parámetros URL', e);
  }

  // Render inicial
  renderCurrentScreen();
}

// API Global unificada en window.CooperaLote para atributos inline onclick y pruebas
Object.assign(CooperaLote, {
  navigateTo,
  volverAtras,
  puedeVolverAtras,
  reiniciarHistorialNavegacion,
  setRole,
  setVariant,
  renderCurrentScreen,
  updateAppNavbar,
  renderSidebar,
  renderMobileNav,
  toggleSidebarGroup,
  toggleQuickActionDrop,
  toggleP01ActionDrop,
  toggleFilterDrop,
  applyFlorFilter,
  init
});
