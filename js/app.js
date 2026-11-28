/**
 * CooperaLote - Controlador Principal y Router de la Aplicación
 * Orquestación de navegación, estados de vista, eventos del DOM e inicio del sistema.
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};

  const getStore = () => CooperaLote.getStore();
  const saveStore = (s) => CooperaLote.saveStore(s);
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const showToast = (m, e) => CooperaLote.showToast(m, e);
  const openModal = (opts) => CooperaLote.openModal?.(opts);
  const closeModal = () => CooperaLote.closeModal?.();
  const toggleMobileSheet = (f) => CooperaLote.toggleMobileSheet?.(f);
  const ICONS = CooperaLote.ICONS;
  const ROLE_NAV = CooperaLote.ROLE_NAV;
  const ROLE_SIDEBAR_GROUPS = CooperaLote.ROLE_SIDEBAR_GROUPS;
  const SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS;

  const appState = {
    currentRole: 'acceso',
    currentScreen: 'A01',
    currentVariant: 'principal',
    florFilter: 'todas'
  };
  CooperaLote.appState = appState;

  function setRole(roleKey) {
    if (!ROLE_NAV[roleKey]) return;
    appState.currentRole = roleKey;
    appState.currentScreen = ROLE_NAV[roleKey].defaultScreen;
    renderCurrentScreen();
  }

  function setVariant(variant) {
    appState.currentVariant = variant;
    renderCurrentScreen();
  }

  function toggleSidebarGroup(groupId) {
    const grp = document.getElementById(groupId);
    if (grp) {
      grp.classList.toggle('is-open');
    }
  }

  function toggleQuickActionDrop(force) {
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

  function toggleP01ActionDrop(force) {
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

  function toggleFilterDrop(force) {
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

  function applyFlorFilter(tipo) {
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

  function renderSidebar() {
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
          <div class="sidebar-group-header" onclick="window.CooperaLote.toggleSidebarGroup('${group.id}');">
            <div class="sidebar-group-left">
              <span class="sidebar-group-icon">${group.icon}</span>
              <span class="sidebar-group-title">${escapeHtml(group.title)}</span>
            </div>
            <svg class="sidebar-group-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <div class="sidebar-group-items">
            ${group.items.map(item => `
              <a class="sidebar-item-link ${item.id === appState.currentScreen ? 'active' : ''}" onclick="window.CooperaLote.navigateTo('${item.id}');">
                <span>${escapeHtml(item.title)}</span>
              </a>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderMobileNav() {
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

  function updateAppNavbar() {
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

    if (topbarSpace) topbarSpace.textContent = roleConfig.roleTitle;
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
    if (dropProdName) dropProdName.textContent = prod.nombre || 'Productor Apícola';
    if (dropOrgName) dropOrgName.textContent = org.nombre || 'Cooperativa Apícola del Mayab';

    if (appState.currentRole === 'productor') {
      const pName = prod.nombre || 'Mateo Pech Chan';
      const shortName = pName.split(' ')[0] + (pName.split(' ')[1] ? ' ' + pName.split(' ')[1] : '');
      const initials = pName.split(' ').map(n => n[0]).slice(0, 2).join('');
      if (spaceLabel) spaceLabel.textContent = `Mi producción · ${shortName}`;
      if (spaceRoleLabel) spaceRoleLabel.textContent = 'Espacio Productor';
      if (spaceIcon) spaceIcon.innerHTML = ICONS.leaf;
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
      if (spaceRoleLabel) spaceRoleLabel.textContent = 'Centro de Acopio';
      if (spaceIcon) spaceIcon.innerHTML = ICONS.building;
      if (userAvatar) userAvatar.textContent = 'BA';
      if (userName) userName.textContent = 'Báscula y Rampa';
      if (userSub) userSub.textContent = 'Operación en turno';
      if (userMenuName) userMenuName.textContent = eqLead.nombre;
      if (userMenuEmail) userMenuEmail.textContent = eqLead.correo;
      if (userMenuRole) userMenuRole.textContent = eqLead.rol;
    } else if (appState.currentRole === 'comercial') {
      const eqSales = org.equipoList?.[1] || { nombre: 'Clara Canul', correo: 'ventas@cooperalote.mx', rol: 'Comercialización' };
      if (spaceLabel) spaceLabel.textContent = `Ventas · ${org.nombre || 'Cooperativa'}`;
      if (spaceRoleLabel) spaceRoleLabel.textContent = 'Comercialización';
      if (spaceIcon) spaceIcon.innerHTML = ICONS.briefcase;
      if (userAvatar) userAvatar.textContent = 'VT';
      if (userName) userName.textContent = 'Comercialización';
      if (userSub) userSub.textContent = 'Contratos y clientes';
      if (userMenuName) userMenuName.textContent = eqSales.nombre;
      if (userMenuEmail) userMenuEmail.textContent = eqSales.correo;
      if (userMenuRole) userMenuRole.textContent = eqSales.rol;
    } else if (appState.currentRole === 'gestion') {
      if (spaceLabel) spaceLabel.textContent = `Gestión · ${org.nombre || 'Cooperativa'}`;
      if (spaceRoleLabel) spaceRoleLabel.textContent = 'Administración';
      if (spaceIcon) spaceIcon.innerHTML = ICONS.settings;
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
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('P02'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.leaf}
            <span>Registrar nueva cosecha</span>
          </button>
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('P03'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.truck}
            <span>Preparar entrega a báscula</span>
          </button>
          <div style="border-top: 1px solid var(--cera-border); margin: 4px 0;"></div>
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('P04'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.document}
            <span>Ver comprobantes de entrega</span>
          </button>
        `;
      } else if (appState.currentRole === 'organizacion') {
        actionLabel.textContent = 'Recibir Entrega';
        actionHeader.textContent = 'Acciones de Acopio';
        actionItems.innerHTML = `
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('O03'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.scale}
            <span>Pesar y recibir lote en báscula</span>
          </button>
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('O04'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.package}
            <span>Formar lote de acopio</span>
          </button>
          <div style="border-top: 1px solid var(--cera-border); margin: 4px 0;"></div>
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('O02'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.users}
            <span>Ver padrón de apicultores</span>
          </button>
        `;
      } else if (appState.currentRole === 'comercial') {
        actionLabel.textContent = 'Nuevo Pedido';
        actionHeader.textContent = 'Acciones Comerciales';
        actionItems.innerHTML = `
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('V03'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.briefcase}
            <span>Registrar contrato de venta</span>
          </button>
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('V05'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.package}
            <span>Consultar inventario disponible</span>
          </button>
          <div style="border-top: 1px solid var(--cera-border); margin: 4px 0;"></div>
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('V02'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.users}
            <span>Directorio de compradores</span>
          </button>
        `;
      } else {
        actionLabel.textContent = 'Acción Rápida';
        actionHeader.textContent = 'Acciones directas';
        actionItems.innerHTML = `
          <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('A02'); window.CooperaLote.toggleQuickActionDrop(false);">
            ${ICONS.building}
            <span>Mis espacios de trabajo</span>
          </button>
        `;
      }
    }
  }

  function renderCurrentScreen() {
    const stage = document.getElementById('viewContainer');
    const screenTitle = document.getElementById('currentScreenTitle');
    const screenCode = document.getElementById('currentScreenCode');
    const screenPurpose = document.getElementById('currentScreenPurpose');

    const isAcceso = appState.currentScreen === 'A01' || appState.currentScreen === 'A02';
    const isPublico = appState.currentRole === 'publico' || appState.currentScreen === 'C01b';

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
      stage.innerHTML = renderer(appState.currentVariant);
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

    // Actualizar contexto y pasos guiados de BeeLin para la pantalla activa
    if (typeof CooperaLote.updateBeelinContext === 'function') {
      CooperaLote.updateBeelinContext(appState.currentScreen);
    }
  }

  function navigateTo(screenId) {
    appState.currentScreen = screenId;
    
    // Cambiar al rol correspondiente si no está en el rol actual
    let targetRole = null;
    for (const roleKey in ROLE_NAV) {
      if (ROLE_NAV[roleKey].items.some(i => i.id === screenId)) {
        targetRole = roleKey;
        break;
      }
    }
    if (targetRole && targetRole !== appState.currentRole) {
      appState.currentRole = targetRole;
    }

    renderCurrentScreen();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function init() {
    document.getElementById('btnToggleSidebar')?.addEventListener('click', () => {
      document.getElementById('appSidebar')?.classList.toggle('mobile-open');
    });

    /**
     * La burbuja de BeeLin es fija en la esquina inferior derecha y se superpone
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

    // Delegación declarativa de eventos (data-action) y manejo global de UI
    document.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.getAttribute('data-action');
        if (action === 'navigate') {
          const target = actionEl.getAttribute('data-target');
          if (target) navigateTo(target);
        } else if (action === 'switch-role') {
          const role = actionEl.getAttribute('data-role');
          const target = actionEl.getAttribute('data-target');
          if (role) setRole(role);
          if (target) navigateTo(target);
        } else if (action === 'open-guide') {
          const tab = actionEl.getAttribute('data-tab') || 'productor';
          CooperaLote.openApicolaGuideModal?.(tab);
        } else if (action === 'open-beelin-help') {
          CooperaLote.openBeelinHelp?.();
        } else if (action === 'toggle-sidebar') {
          document.getElementById('appSidebar')?.classList.toggle('mobile-open');
        } else if (action === 'stepper-adjust') {
          const inputId = actionEl.getAttribute('data-input');
          const delta = parseFloat(actionEl.getAttribute('data-delta')) || 0;
          if (inputId) CooperaLote.adjustStepper?.(inputId, delta);
        } else if (action === 'stepper-set') {
          const inputId = actionEl.getAttribute('data-input');
          const val = parseFloat(actionEl.getAttribute('data-val')) || 0;
          if (inputId) CooperaLote.setStepperVal?.(inputId, val);
        }
      }

      const spaceCard = document.querySelector('.sidebar-space-card');
      const spaceDropdown = document.getElementById('navbarSpaceDropdown');
      if (spaceCard && !spaceCard.contains(e.target)) {
        spaceDropdown?.classList.remove('is-open');
      }

      const userWrapper = document.querySelector('.navbar-user-wrapper');
      const userDropdown = document.getElementById('navbarUserDropdown');
      if (userWrapper && !userWrapper.contains(e.target)) {
        userDropdown?.classList.remove('is-open');
      }

      const quickDrop = document.getElementById('quickActionDropContainer');
      const quickMenu = document.getElementById('quickActionDropMenu');
      if (quickDrop && !quickDrop.contains(e.target)) {
        quickMenu?.classList.remove('is-open');
        quickDrop.classList.remove('is-open');
      }

      const p01Drop = document.getElementById('p01ActionDropContainer');
      const p01Menu = document.getElementById('p01ActionDropMenu');
      if (p01Drop && !p01Drop.contains(e.target)) {
        p01Menu?.classList.remove('is-open');
        p01Drop.classList.remove('is-open');
      }

      const filterDrop = document.getElementById('filterFlorDropContainer');
      const filterMenu = document.getElementById('filterFlorDropMenu');
      if (filterDrop && !filterDrop.contains(e.target)) {
        filterMenu?.classList.remove('is-open');
        filterDrop.classList.remove('is-open');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        toggleMobileSheet(false);
        document.getElementById('navbarSpaceDropdown')?.classList.remove('is-open');
        document.getElementById('navbarUserDropdown')?.classList.remove('is-open');
        document.getElementById('quickActionDropMenu')?.classList.remove('is-open');
        document.getElementById('quickActionDropContainer')?.classList.remove('is-open');
        document.getElementById('p01ActionDropMenu')?.classList.remove('is-open');
        document.getElementById('p01ActionDropContainer')?.classList.remove('is-open');
        document.getElementById('filterFlorDropMenu')?.classList.remove('is-open');
        document.getElementById('filterFlorDropContainer')?.classList.remove('is-open');
      }
    });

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

  // Iniciar al cargar el DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
