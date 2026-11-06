/**
 * CooperaLote v2 · Prototipo Interactivo y Sistema de Diseño
 * Manejador de Vistas, Datos Falsos Coherentes y Personalizador de Temas en Vivo
 */

(function () {
  'use strict';

  // ==========================================
  // 1. TEMAS Y PRESETS DE DISEÑO
  // ==========================================
  const THEME_PRESETS = {
    tren_maya: {
      name: 'Jade & Oro Peninsular',
      vars: {
        '--bg': '#F7F5EE',
        '--surface': '#FFFFFF',
        '--surface-alt': '#EFECE2',
        '--ink': '#0C2822',
        '--muted': '#456057',
        '--primary': '#0D3B32',
        '--primary-hover': '#07241E',
        '--primary-ink': '#FFFFFF',
        '--accent': '#C59B27',
        '--line': '#D8DCD5',
        '--border-control': '#5A756C',
        '--radius': '12px',
        '--font-sans': "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif"
      }
    },
    mayab: {
      name: 'Mayab Clásico (Mockup)',
      vars: {
        '--bg': '#F8F6EF',
        '--surface': '#FFFFFF',
        '--surface-alt': '#F3F1E7',
        '--ink': '#163C35',
        '--muted': '#52635D',
        '--primary': '#163C35',
        '--primary-hover': '#0E2924',
        '--primary-ink': '#FFFFFF',
        '--accent': '#B47C24',
        '--line': '#D9DED8',
        '--border-control': '#6B7C73',
        '--radius': '10px',
        '--font-sans': "'Inter', -apple-system, sans-serif"
      }
    },
    ambar: {
      name: 'Ámbar & Miel Pura',
      vars: {
        '--bg': '#FCF9F2',
        '--surface': '#FFFFFF',
        '--surface-alt': '#F6EEDB',
        '--ink': '#3B2314',
        '--muted': '#785A46',
        '--primary': '#B45309',
        '--primary-hover': '#92400E',
        '--primary-ink': '#FFFFFF',
        '--accent': '#F59E0B',
        '--line': '#EADCC9',
        '--border-control': '#8C6D58',
        '--radius': '12px',
        '--font-sans': "'Plus Jakarta Sans', 'Inter', sans-serif"
      }
    },
    selva: {
      name: 'Selva & Botánica',
      vars: {
        '--bg': '#F1F7F4',
        '--surface': '#FFFFFF',
        '--surface-alt': '#E4EFEA',
        '--ink': '#0F2E23',
        '--muted': '#406356',
        '--primary': '#065F46',
        '--primary-hover': '#044432',
        '--primary-ink': '#FFFFFF',
        '--accent': '#10B981',
        '--line': '#D0E3D9',
        '--border-control': '#527A6B',
        '--radius': '8px',
        '--font-sans': "'Inter', sans-serif"
      }
    },
    tierra: {
      name: 'Tierra Maya & Terracota',
      vars: {
        '--bg': '#FAF5F0',
        '--surface': '#FFFFFF',
        '--surface-alt': '#EFE4DA',
        '--ink': '#382218',
        '--muted': '#73574A',
        '--primary': '#853216',
        '--primary-hover': '#65240E',
        '--primary-ink': '#FFFFFF',
        '--accent': '#D97706',
        '--line': '#E6D7CB',
        '--border-control': '#87695B',
        '--radius': '10px',
        '--font-sans': "'Inter', sans-serif"
      }
    },
    pizarra: {
      name: 'Azul Pizarra Moderno',
      vars: {
        '--bg': '#F8FAFC',
        '--surface': '#FFFFFF',
        '--surface-alt': '#F1F5F9',
        '--ink': '#0F172A',
        '--muted': '#475569',
        '--primary': '#1E3A8A',
        '--primary-hover': '#172554',
        '--primary-ink': '#FFFFFF',
        '--accent': '#2563EB',
        '--line': '#E2E8F0',
        '--border-control': '#64748B',
        '--radius': '10px',
        '--font-sans': "'Inter', sans-serif"
      }
    },
    noche: {
      name: 'Modo Noche Apícola (Dark)',
      vars: {
        '--bg': '#0F1A17',
        '--surface': '#182924',
        '--surface-alt': '#213630',
        '--ink': '#E2EBE7',
        '--muted': '#96ADA4',
        '--primary': '#2DD4BF',
        '--primary-hover': '#14B8A6',
        '--primary-ink': '#0F1A17',
        '--accent': '#FBBF24',
        '--line': '#2E4941',
        '--border-control': '#4E7367',
        '--radius': '12px',
        '--font-sans': "'Inter', sans-serif"
      }
    }
  };

  // Mapeo de Mockups originales PNG en imgs/v2/
  const MOCKUP_FILES = {
    'A01': 'mockups/imgs/v2/A01-principal-desktop-r2.png',
    'A02': 'mockups/imgs/v2/A02-principal-desktop-r2.png',
    'P01': 'mockups/imgs/v2/P01-principal-mobile-r2.png',
    'P02': 'mockups/imgs/v2/P02-principal-mobile-r2.png',
    'P03': 'mockups/imgs/v2/P03-principal-mobile-r3.png',
    'P04': 'mockups/imgs/v2/P04-principal-mobile-r2.png',
    'O01': 'mockups/imgs/v2/O01-principal-desktop-r2.png',
    'O02': 'mockups/imgs/v2/O02-principal-desktop-r2.png',
    'O03': 'mockups/imgs/v2/O03-principal-desktop-r2.png',
    'O04': 'mockups/imgs/v2/O04-principal-desktop-r2.png',
    'O05': 'mockups/imgs/v2/O05-principal-desktop-r3.png',
    'O06': 'mockups/imgs/v2/O06-principal-desktop-r2.png',
    'V01': 'mockups/imgs/v2/V01-principal-desktop-r2.png',
    'V02': 'mockups/imgs/v2/V02-principal-desktop-r2.png',
    'V03': 'mockups/imgs/v2/V03-principal-desktop-r2.png',
    'V04': 'mockups/imgs/v2/V04-principal-desktop-r3.png',
    'V05': 'mockups/imgs/v2/V05-principal-desktop-r3.png',
    'V06': 'mockups/imgs/v2/V06-principal-desktop-r2.png',
    'C01a': 'mockups/imgs/v2/C01a-principal-desktop-r2.png',
    'C01b': 'mockups/imgs/v2/C01b-principal-mobile-r2.png',
    'C02': 'mockups/imgs/v2/C02-principal-mobile-r3.png',
    'C03a': 'mockups/imgs/v2/C03a-principal-desktop-r2.png',
    'C03b': 'mockups/imgs/v2/C03b-principal-desktop-r2.png',
    'G01': 'mockups/imgs/v2/G01-principal-desktop-r3.png',
    'G02': 'mockups/imgs/v2/G02-principal-desktop-r3.png'
  };

  // ==========================================
  // 2. ESTADO GLOBAL DE LA APLICACIÓN
  // ==========================================
  const appState = {
    currentRole: 'acceso',         // 'productor' | 'organizacion' | 'comercial' | 'gestion' | 'publico' | 'acceso'
    currentScreen: 'A01',          // Código de pantalla actual (inicia en Login A01)
    currentVariant: 'principal',   // 'principal' | 'vacio' | 'conflicto' | 'offline'
    deviceMode: 'desktop',         // 'desktop' | 'mobile'
    activeTheme: 'tren_maya',
    customVars: {}
  };

  // ==========================================
  // 3. ESTRUCTURA DE NAVEGACIÓN POR ROL
  // ==========================================
  const ROLE_NAV = {
    productor: {
      roleTitle: 'Espacio Productor',
      workspaceName: 'Mi producción · Mateo Pech',
      icon: '🌿',
      defaultScreen: 'P01',
      items: [
        { id: 'P01', title: 'Mi resumen', icon: '📊', desc: 'Producción propia y entregas' },
        { id: 'P02', title: 'Mi producción', icon: '🌾', desc: 'Registro de cosechas en apiarios' },
        { id: 'P03', title: 'Mis entregas', icon: '🚚', desc: 'Entregas a la organización' },
        { id: 'P04', title: 'Mis documentos', icon: '📁', desc: 'Comprobantes y trazabilidad' },
        { id: 'C02', title: 'Pendientes / Offline', icon: '⏳', desc: 'Cola local en este dispositivo' }
      ]
    },
    organizacion: {
      roleTitle: 'Operación Organización',
      workspaceName: 'Organización Demo del Mayab',
      icon: '🏢',
      defaultScreen: 'O01',
      items: [
        { id: 'O01', title: 'Resumen operativo', icon: '📈', desc: 'Balance al corte y tareas' },
        { id: 'O02', title: 'Productores', icon: '👥', desc: 'Padrón y vinculaciones' },
        { id: 'O03', title: 'Recepción entregas', icon: '📥', desc: 'Báscula y confirmación' },
        { id: 'O04', title: 'Lotes y trazabilidad', icon: '📦', desc: 'Formación y genealogía' },
        { id: 'O05', title: 'Inventario & Kardex', icon: '🏷️', desc: 'Físico, comprometido y disponible' },
        { id: 'O06', title: 'Evidencias', icon: '📎', desc: 'Análisis y documentos' },
        { id: 'C03a', title: 'Reportes', icon: '📊', desc: 'Exportación de balance' },
        { id: 'C03b', title: 'Historial', icon: '📜', desc: 'Bitácora inmutable' }
      ]
    },
    comercial: {
      roleTitle: 'Área Comercial / Ventas',
      workspaceName: 'Ventas · Organización Mayab',
      icon: '💼',
      defaultScreen: 'V01',
      items: [
        { id: 'V01', title: 'Resumen comercial', icon: '💼', desc: 'Pedidos, entregas y cobros' },
        { id: 'V02', title: 'Clientes', icon: '🤝', desc: 'Cartera y acuerdos' },
        { id: 'V03', title: 'Pedidos', icon: '📋', desc: 'Seguimiento de pedidos' },
        { id: 'V04', title: 'Nuevo pedido', icon: '➕', desc: 'Captura y compromisos' },
        { id: 'V05', title: 'Preparar entrega', icon: '📦', desc: 'Salida vinculada de inventario' },
        { id: 'V06', title: 'Registrar cobro', icon: '💵', desc: 'Cobros recibidos sin alterar stock' }
      ]
    },
    gestion: {
      roleTitle: 'Gestión y Configuración',
      workspaceName: 'Configuración · Mayab',
      icon: '⚙️',
      defaultScreen: 'G01',
      items: [
        { id: 'G01', title: 'Equipo y permisos', icon: '🛡️', desc: 'Responsabilidades del espacio' },
        { id: 'G02', title: 'Preferencias y ayuda', icon: '⚙️', desc: 'Unidades, moneda y guías' }
      ]
    },
    publico: {
      roleTitle: 'Consulta Pública QR',
      workspaceName: 'Vista del Consumidor',
      icon: '🔍',
      defaultScreen: 'C01b',
      items: [
        { id: 'C01b', title: 'Consulta pública QR', icon: '🔍', desc: 'Escaneo de lote en frasco' },
        { id: 'C01a', title: 'Compartir lote', icon: '🔗', desc: 'Elegir campos públicos' }
      ]
    },
    acceso: {
      roleTitle: 'Acceso y Onboarding',
      workspaceName: 'Portal de Ingreso',
      icon: '🔐',
      defaultScreen: 'A01',
      items: [
        { id: 'A01', title: 'Entrar a CooperaLote', icon: '🔐', desc: 'Inicio de sesión' },
        { id: 'A02', title: 'Elegir espacio', icon: '🧭', desc: 'Propio vs Organización' }
      ]
    }
  };

  // ==========================================
  // 4. RENDERS DE PANTALLAS (HTML ESTÁTICO FIEL)
  // ==========================================
  const SCREEN_RENDERERS = {
    // A01: Acceso / Login (Diseño Split: Panal 3D a la Izquierda + Glifos Mayas de Fondo a la Derecha)
    'A01': function (variant) {
      const isError = variant === 'conflicto' || variant === 'error';
      return `
        <div class="login-split-wrapper">
          <!-- Columna Izquierda: Render 3D del Panal en Verde Jade y Oro -->
          <div class="login-visual-pane">
            <img src="mockups/imgs/honeycomb-3d.jpg" alt="CooperaLote" class="login-hero-img">
          </div>

          <!-- Columna Derecha: Formulario Limpio con Textura de Glifos Mayas -->
          <div class="login-form-pane">
            <div>
              <div class="login-brand-row">
                <div class="login-brand-icon">
                  <svg viewBox="0 0 24 24">
                    <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5" fill="none" stroke="#E5C365" stroke-width="2" stroke-linejoin="round"/>
                    <circle cx="12" cy="12.5" r="3" fill="#E5C365"/>
                  </svg>
                </div>
                <div>
                  <div class="login-brand-text">CooperaLote</div>
                </div>
              </div>

              <div class="login-form-header">
                <h1 class="login-form-title">Iniciar sesión</h1>
                <p class="login-form-subtitle">Ingresa tus datos para continuar.</p>
              </div>

              ${isError ? `
                <div class="notice-box notice-error" style="margin-bottom: 18px;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <div>
                    <strong>Correo o contraseña incorrectos</strong>
                    <p style="margin-top: 2px; font-size: 12.5px;">Revisa tus datos e inténtalo de nuevo.</p>
                  </div>
                </div>
              ` : ''}

              <form onsubmit="event.preventDefault(); window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('A02');">
                <div class="login-input-field">
                  <label class="form-label">
                    <span>Correo electrónico</span>
                  </label>
                  <input type="email" class="form-control" value="mateo.pech@apicola.demo" placeholder="ejemplo@correo.com" required>
                </div>

                <div class="login-input-field">
                  <label class="form-label">
                    <span>Contraseña</span>
                    <a href="#" style="color: var(--primary); font-weight: 600; font-size: 12px; text-decoration: none;" onclick="alert('Te enviamos un enlace a tu correo para restablecer tu contraseña.'); return false;">
                      ¿Olvidaste tu contraseña?
                    </a>
                  </label>
                  <input type="password" id="loginPasswordField" class="form-control" value="••••••••••••" required>
                  <button type="button" class="password-toggle-btn" onclick="const f = document.getElementById('loginPasswordField'); const isPass = f.type === 'password'; f.type = isPass ? 'text' : 'password'; this.querySelector('span').textContent = isPass ? 'Ocultar' : 'Mostrar';">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <span>Mostrar</span>
                  </button>
                </div>

                <button type="submit" class="login-submit-btn">
                  <span>Entrar</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </form>

              <!-- Selector rápido para probar perfiles -->
              <div class="login-divider">
                <span>Cuentas de prueba</span>
              </div>

              <div class="demo-roles-pills">
                <button type="button" class="demo-role-pill" onclick="window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P01');">
                  <svg viewBox="0 0 24 24">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>Productor</span>
                </button>
                <button type="button" class="demo-role-pill" onclick="window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O01');">
                  <svg viewBox="0 0 24 24">
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                    <line x1="9" y1="22" x2="9" y2="22.01"></line>
                    <line x1="15" y1="22" x2="15" y2="22.01"></line>
                    <line x1="9" y1="6" x2="9" y2="6.01"></line>
                    <line x1="15" y1="6" x2="15" y2="6.01"></line>
                    <line x1="9" y1="10" x2="9" y2="10.01"></line>
                    <line x1="15" y1="10" x2="15" y2="10.01"></line>
                    <line x1="9" y1="14" x2="9" y2="14.01"></line>
                    <line x1="15" y1="14" x2="15" y2="14.01"></line>
                    <line x1="9" y1="18" x2="9" y2="18.01"></line>
                    <line x1="15" y1="18" x2="15" y2="18.01"></line>
                  </svg>
                  <span>Cooperativa</span>
                </button>
                <button type="button" class="demo-role-pill" onclick="window.CooperaLote.setRole('comercial'); window.CooperaLote.navigateTo('V01');">
                  <svg viewBox="0 0 24 24">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                  <span>Ventas</span>
                </button>
              </div>
            </div>

            <div class="login-form-footer">
              <a href="#" style="color: var(--muted); text-decoration: none;" onclick="alert('Soporte técnico: contacto@cooperalote.mx'); return false;">¿Tienes problemas para entrar? Contáctanos</a>
            </div>
          </div>
        </div>
      `;
    },

    // A02: Elegir Espacio de Trabajo (Glassmorphism con fondo Maya difuminado + Tarjetas Verde Premium #0F3D30 + Acentos Miel y Relieve Táctil)
    'A02': function (variant) {
      return `
        <div class="a02-glass-backdrop">
          <div class="space-selector-master-card">
            <!-- Barra Superior del Panel -->
            <div class="space-master-topbar">
              <div class="space-master-brand">
                <div class="space-master-logo-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.2" stroke-linejoin="round">
                    <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                    <circle cx="12" cy="12.5" r="3" fill="#F59E0B"/>
                  </svg>
                </div>
                <div class="space-master-brand-name">CooperaLote</div>
              </div>

              <div style="display: flex; align-items: center; gap: 12px;">
                <button class="space-invite-btn" onclick="window.CooperaLote.navigateTo('A01');" style="padding: 7px 15px; font-size: 13px; height: 38px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  <span>Cambiar de cuenta</span>
                </button>
                <div class="space-master-date-pill">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span>05 nov 2026</span>
                </div>
              </div>
            </div>

            <!-- Encabezado Principal -->
            <div class="space-master-header">
              <h1 class="space-master-title">Mis espacios de trabajo</h1>
              <p class="space-master-subtitle">Accede a tus espacios en CooperaLote para registrar tu producción, recibir productos y llevar tu inventario.</p>
            </div>

            <!-- Sección: Espacios Activos con acento Miel -->
            <div class="space-section-label">Espacios activos</div>

            <!-- Tarjeta 1: Mi Producción (Verde Premium #0F3D30 + Acento Miel) -->
            <div class="space-row-card">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22v-9"></path>
                    <path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"></path>
                    <path d="M12 17c2 0 4-1 5-3"></path>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>Mi producción · Mateo Pech</h3>
                  <p>Producción y ventas propias en apiarios de Hopelchén.</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag tag-honey">
                      <span class="space-row-tag tag-honey-dot"></span>
                      100.00 kg disponibles en apiario
                    </span>
                    <span class="space-row-tag tag-honey-subtle">Cuenta personal</span>
                  </div>
                </div>
              </div>
              <button class="space-open-btn" onclick="window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P01');">
                <span>Abrir espacio</span>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>

            <!-- Tarjeta 2: Organización Demo del Mayab (Verde Premium #0F3D30 + Acento Miel) -->
            <div class="space-row-card">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>Organización Demo del Mayab</h3>
                  <p>Centro de acopio en báscula, formación de lotes e inventario general.</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag tag-honey">
                      <span class="space-row-tag tag-honey-dot"></span>
                      80.00 kg en bodega para venta
                    </span>
                    <span class="space-row-tag tag-honey-subtle">24 apicultores vinculados</span>
                  </div>
                </div>
              </div>
              <button class="space-open-btn" onclick="window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O01');">
                <span>Abrir espacio</span>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>

            <!-- Botones Inferiores de Acción con Relieve Táctil -->
            <div class="space-bottom-actions">
              <button class="space-create-btn" onclick="alert('Asistente para crear nuevo espacio independiente...');">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Crear espacio independiente</span>
              </button>

              <button class="space-invite-btn" onclick="prompt('Ingresa el código de invitación de tu cooperativa:');">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <span>Revisar invitación</span>
              </button>
            </div>
          </div>
        </div>
      `;
    },

    // P01: Mi Resumen (Productor)
    'P01': function (variant) {
      if (variant === 'vacio') {
        return `
          <div class="card" style="text-align: center; padding: 48px 24px; max-width: 600px; margin: 30px auto;">
            <div style="font-size: 44px; margin-bottom: 12px;">🌾</div>
            <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">Aún no tienes cosechas registradas</h2>
            <p style="color: var(--muted); font-size: 14px; margin: 8px auto 24px; max-width: 440px;">
              Registra tu primera producción en el apiario para llevar el control de tus kilogramos disponibles y poder preparar entregas.
            </p>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('P02');">
              + Registrar mi primera producción
            </button>
          </div>
        `;
      }

      return `
        <div>
          <!-- Banner de contexto Productor -->
          <div class="notice-box notice-info" style="margin-bottom: 20px;">
            <span>🌿</span>
            <div style="flex: 1;">
              <strong>Espacio propio · Mateo Pech Chan</strong>
              <div style="font-size: 12.5px; margin-top: 2px;">
                Apiario "Flor de Tajonal" · Hopelchén, Campeche. Registros de uso exclusivo personal.
              </div>
            </div>
            <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('P02');">+ Cosecha</button>
          </div>

          <!-- Métricas del Productor -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Disponible propio</div>
              <div class="stat-value">100.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Miel Multiflora en apiario</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">En revisión de entrega</div>
              <div class="stat-value">0.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Sin compromisos pendientes</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Última entrega recibida</div>
              <div class="stat-value">100.00 <span class="unit">kg</span></div>
              <div class="stat-sub">05/Nov/2026 · Org. Mayab (Confirmada)</div>
            </div>
          </div>

          <!-- Acciones Rápidas Prioritarias -->
          <div class="card" style="margin-bottom: 24px;">
            <div class="card-header">
              <h2 class="card-title">¿Qué necesitas atender hoy?</h2>
              <span class="badge badge-neutral">Tareas sugeridas</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px;">
              <div style="padding: 14px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface-alt); display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="font-weight: 750; font-size: 14.5px; color: var(--ink);">🌾 Declarar nueva cosecha</div>
                  <p style="font-size: 13px; color: var(--muted); margin-top: 4px;">Captura peso neto recolectado, fecha y apiario de origen.</p>
                </div>
                <button class="btn-primary btn-sm" style="margin-top: 12px; align-self: flex-start;" onclick="window.CooperaLote.navigateTo('P02');">
                  Registrar producción
                </button>
              </div>

              <div style="padding: 14px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface-alt); display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="font-weight: 750; font-size: 14.5px; color: var(--ink);">🚚 Preparar entrega a cooperativa</div>
                  <p style="font-size: 13px; color: var(--muted); margin-top: 4px;">Tienes 100.00 kg listos para remitir a Org. Demo del Mayab.</p>
                </div>
                <button class="btn-secondary btn-sm" style="margin-top: 12px; align-self: flex-start;" onclick="window.CooperaLote.navigateTo('P03');">
                  Preparar entrega
                </button>
              </div>
            </div>
          </div>

          <!-- Historial de Registros Propios -->
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Mis registros recientes</h2>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('P04');">Ver todos mis documentos →</button>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Tipo</th>
                    <th>Fecha</th>
                    <th>Cantidad</th>
                    <th>Destino / Origen</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>ENT-2026-015</strong></td>
                    <td>Entrega remitida</td>
                    <td>05/Nov/2026</td>
                    <td><strong>100.00 kg</strong></td>
                    <td>Organización Demo del Mayab</td>
                    <td><span class="badge badge-success">✓ Recibida completa</span></td>
                  </tr>
                  <tr>
                    <td><strong>COS-2026-003</strong></td>
                    <td>Cosecha apiario</td>
                    <td>04/Nov/2026</td>
                    <td><strong>100.00 kg</strong></td>
                    <td>Apiario Flor de Tajonal</td>
                    <td><span class="badge badge-neutral">Disponible propio</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // P02: Mi Producción (Productor)
    'P02': function (variant) {
      const isError = variant === 'conflicto' || variant === 'error';

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Cosechas y Producción en Apiarios</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Registra tu miel obtenida antes de programar su entrega o venta.</p>
            </div>
            <button class="btn-primary" onclick="alert('Abriendo formulario de captura rápida...');">
              + Nueva Cosecha
            </button>
          </div>

          <!-- Formulario de Captura Fiel al Mockup P02 -->
          <div class="card" style="margin-bottom: 24px; border: 1.5px solid var(--line);">
            <div class="card-header">
              <h3 class="card-title">Capturar nueva producción</h3>
              <span class="badge badge-neutral">Borrador local</span>
            </div>

            ${isError ? `
              <div class="notice-box notice-error">
                <span>⚠️</span>
                <div>
                  <strong>Error en la cantidad capturada</strong>
                  <p>La cantidad ingresada debe ser un número positivo mayor a 0 kg. Tus datos se conservan.</p>
                </div>
              </div>
            ` : ''}

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label">Fecha de cosecha <span class="req">*</span></label>
                <input type="date" class="form-control" value="2026-11-04">
              </div>

              <div class="form-group">
                <label class="form-label">Tipo de miel <span class="req">*</span></label>
                <select class="form-control">
                  <option selected>Miel Multiflora Silvestre (Tajonal / Dzidzilché)</option>
                  <option>Miel Monofloral de Tsitsilché</option>
                  <option>Miel de Enredaderas de Monte</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Cantidad neta (kg) <span class="req">*</span></label>
                <input type="number" class="form-control" value="${isError ? '-10.00' : '100.00'}" step="0.01">
                <div class="form-hint">Acepta decimales (ej. 100.50 kg)</div>
              </div>

              <div class="form-group">
                <label class="form-label">Apiario de procedencia</label>
                <input type="text" class="form-control" value="Apiario Flor de Tajonal · Lote 4">
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line);">
              <button class="btn-secondary" type="button">Cancelar</button>
              <button class="btn-primary" type="button" onclick="window.CooperaLote.showToast('Cosecha de 100.00 kg guardada con éxito');">
                Guardar producción (100.00 kg)
              </button>
            </div>
          </div>

          <!-- Lista de Cosechas -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Historial de cosechas registradas</h3>
              <span class="badge badge-success">Total: 100.00 kg disponibles</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Floración</th>
                    <th>Ubicación</th>
                    <th>Cantidad</th>
                    <th>Estado de disponibilidad</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>COS-2026-003</strong></td>
                    <td>04/Nov/2026</td>
                    <td>Multiflora Tajonal</td>
                    <td>Hopelchén, Camp.</td>
                    <td><strong>100.00 kg</strong></td>
                    <td><span class="badge badge-success">Disponible para entrega</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // P03: Mis Entregas (Productor)
    'P03': function (variant) {
      const isDiff = variant === 'conflicto' || variant === 'diferencia';

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Mis Entregas a Organizaciones</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Seguimiento de miel entregada a centros de acopio y recepción en báscula.</p>
            </div>
            <button class="btn-primary" onclick="alert('Preparando nueva entrega...');">
              + Preparar Entrega
            </button>
          </div>

          ${isDiff ? `
            <div class="notice-box notice-warning">
              <span>⚠️</span>
              <div style="flex: 1;">
                <strong>Diferencia detectada en recepción</strong>
                <p style="margin-top: 2px;">
                  Declaraste <strong>100.00 kg</strong> pero la organización pesó <strong>98.00 kg</strong> en báscula (Diferencia: 2.00 kg por aclarar). Los 2 kg no se convierten automáticamente en pérdida.
                </p>
                <div style="margin-top: 8px;">
                  <button class="btn-secondary btn-sm" style="background: white;">Aportar aclaración</button>
                  <button class="btn-secondary btn-sm" style="background: white;">Ver ticket de báscula</button>
                </div>
              </div>
            </div>
          ` : ''}

          <!-- Tarjeta de la Entrega Principal -->
          <div class="card" style="margin-bottom: 20px;">
            <div class="card-header">
              <div>
                <span class="view-code-tag">ENT-2026-015</span>
                <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">Organización Demo del Mayab</span>
              </div>
              <span class="badge ${isDiff ? 'badge-warning' : 'badge-success'}">
                ${isDiff ? '⚠️ Diferencia en revisión (2.00 kg)' : '✓ Recibida y confirmada'}
              </span>
            </div>

            <!-- Línea de Tiempo del Recorrido -->
            <div style="display: flex; gap: 8px; margin: 16px 0; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); flex-wrap: wrap;">
              <div style="flex: 1; min-width: 140px;">
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">1. Remitido por productor</div>
                <div style="font-size: 14px; font-weight: 800; color: var(--ink);">100.00 kg</div>
                <div style="font-size: 11.5px; color: var(--muted);">05/Nov/2026 · 09:30 AM</div>
              </div>

              <div style="flex: 1; min-width: 140px;">
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">2. Pesaje en báscula</div>
                <div style="font-size: 14px; font-weight: 800; color: var(--ink);">${isDiff ? '98.00 kg' : '100.00 kg'}</div>
                <div style="font-size: 11.5px; color: var(--muted);">Báscula Certificada #02</div>
              </div>

              <div style="flex: 1; min-width: 140px;">
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">3. Destino en organización</div>
                <div style="font-size: 14px; font-weight: 800; color: var(--primary);">Lote LOT-2026-MAYA-001</div>
                <div style="font-size: 11.5px; color: var(--muted);">Tanque Acero Inox A</div>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; pt-3; border-top: 1px solid var(--line-light);">
              <span style="font-size: 13px; color: var(--muted);">Comprobante oficial: <strong>REC-2026-0089.pdf</strong></span>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.showToast('Descargando comprobante de pesaje...');">
                📄 Descargar Comprobante Oficial
              </button>
            </div>
          </div>
        </div>
      `;
    },

    // P04: Mis Documentos (Productor)
    'P04': function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Mis Documentos y Evidencias de Producción</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Comprobantes de entrega, resultados de laboratorio y certificados de no adulteración.</p>
          </div>

          <div class="card">
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Tipo</th>
                    <th>Vínculo</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>REC-2026-0089.pdf</strong></td>
                    <td>Comprobante de báscula</td>
                    <td>Entrega ENT-2026-015</td>
                    <td>05/Nov/2026</td>
                    <td><span class="badge badge-success">Emitido</span></td>
                    <td><button class="btn-secondary btn-sm">Ver</button></td>
                  </tr>
                  <tr>
                    <td><strong>LAB-HUM-2026-03.pdf</strong></td>
                    <td>Análisis de humedad (18.2%)</td>
                    <td>Cosecha COS-2026-003</td>
                    <td>04/Nov/2026</td>
                    <td><span class="badge badge-success">Aprobado</span></td>
                    <td><button class="btn-secondary btn-sm">Ver</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // O01: Resumen de Operación (Organización)
    'O01': function (variant) {
      if (variant === 'cargando') {
        return `
          <div class="card" style="padding: 40px; text-align: center;">
            <div style="font-size: 28px; margin-bottom: 12px; animation: spin 1s infinite linear;">⬡</div>
            <p style="font-weight: 700; color: var(--ink);">Cargando balance de existencias...</p>
            <p style="font-size: 13px; color: var(--muted);">Consultando registros del servidor central.</p>
          </div>
        `;
      }

      return `
        <div>
          <!-- Contexto Operación -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">Resumen de Operación · Mayab</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Corte al 06/Nov/2026 · Acopio, Lotes e Inventario en Bodega</p>
            </div>
            <div style="display: flex; gap: 10px;">
              <button class="btn-primary" onclick="window.CooperaLote.navigateTo('O03');">
                📥 Recibir Nueva Entrega
              </button>
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('O04');">
                📦 Formar Lote
              </button>
            </div>
          </div>

          <!-- Métricas de Balance Estricto (100 kg entrada - 20 kg salida = 80 kg final) -->
          <div class="stats-grid">
            <div class="stat-card" style="border-top: 3px solid var(--primary);">
              <div class="stat-label">Entradas del periodo</div>
              <div class="stat-value">100.00 <span class="unit">kg</span></div>
              <div class="stat-sub">1 entrega recibida (Mateo Pech)</div>
            </div>

            <div class="stat-card" style="border-top: 3px solid var(--accent);">
              <div class="stat-label">Salidas comerciales</div>
              <div class="stat-value">20.00 <span class="unit">kg</span></div>
              <div class="stat-sub">40 frascos de 500 g (PED-0042)</div>
            </div>

            <div class="stat-card" style="border-top: 3px solid #10B981;">
              <div class="stat-label">Existencia física al corte</div>
              <div class="stat-value">80.00 <span class="unit">kg</span></div>
              <div class="stat-sub">En tanques de almacenamiento</div>
            </div>

            <div class="stat-card" style="border-top: 3px solid var(--border-control);">
              <div class="stat-label">Disponible para nuevas ventas</div>
              <div class="stat-value">80.00 <span class="unit">kg</span></div>
              <div class="stat-sub">0.00 kg comprometidos actualmente</div>
            </div>
          </div>

          <!-- Bandeja "Por Revisar" Obligatoria -->
          <div class="card" style="margin-bottom: 24px;">
            <div class="card-header">
              <h3 class="card-title">⚠️ Tareas pendientes de atención operativa</h3>
              <span class="badge badge-warning">2 pendientes</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: var(--surface-alt); border-radius: var(--radius); border-left: 3px solid var(--warning-ink);">
                <div>
                  <div style="font-weight: 750; font-size: 14px; color: var(--ink);">Báscula #02: Revisar pesaje de productor Rosalía Tun</div>
                  <div style="font-size: 12.5px; color: var(--muted);">Entregó 120.00 kg declarados · Requiere confirmación de tara de tambos</div>
                </div>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('O03');">Revisar pesaje</button>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: var(--surface-alt); border-radius: var(--radius); border-left: 3px solid var(--info-ink);">
                <div>
                  <div style="font-weight: 750; font-size: 14px; color: var(--ink);">Lote LOT-2026-MAYA-001: Subir certificado de laboratorio</div>
                  <div style="font-size: 12.5px; color: var(--muted);">Falta adjuntar resultado final de conteo polínico</div>
                </div>
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('O06');">Adjuntar</button>
              </div>
            </div>
          </div>

          <!-- Lotes Activos -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Lotes activos en almacén</h3>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('O04');">Ver detalle de lotes →</button>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Lote</th>
                    <th>Producto</th>
                    <th>Volumen Inicial</th>
                    <th>Despachado</th>
                    <th>Saldo Disponible</th>
                    <th>Condición</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>LOT-2026-MAYA-001</strong></td>
                    <td>Miel Multiflora Chenes Extra</td>
                    <td>100.00 kg</td>
                    <td>20.00 kg</td>
                    <td><strong style="color: var(--primary);">80.00 kg</strong></td>
                    <td><span class="badge badge-success">Aprobado para venta</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // O02: Productores (Organización)
    'O02': function (variant) {
      if (variant === 'vacio') {
        return `
          <div class="card" style="text-align: center; padding: 48px 24px; max-width: 600px; margin: 30px auto;">
            <div style="font-size: 40px; margin-bottom: 12px;">👥</div>
            <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">No hay productores en el padrón</h2>
            <p style="color: var(--muted); font-size: 14px; margin: 8px auto 20px;">
              Agrega a los productores que entregan miel en la cooperativa. Esto no les otorga acceso inmediato al sistema hasta que vincules su cuenta.
            </p>
            <button class="btn-primary">+ Registrar primer productor</button>
          </div>
        `;
      }

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Padrón de Productores Apícolas</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Directorio de apicultores, localidades y vinculación de cuentas.</p>
            </div>
            <button class="btn-primary" onclick="alert('Registrar nuevo productor...');">+ Registrar Productor</button>
          </div>

          <div class="card">
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre del Productor</th>
                    <th>Comunidad / Municipio</th>
                    <th>Aportación Histórica</th>
                    <th>Acceso al Sistema</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>PROD-001</strong></td>
                    <td><strong>Mateo Pech Chan</strong></td>
                    <td>Hopelchén, Campeche</td>
                    <td>100.00 kg (Campaña 2026)</td>
                    <td><span class="badge badge-success">✓ Cuenta vinculada</span></td>
                    <td><button class="btn-secondary btn-sm" onclick="alert('Viendo ficha de Mateo Pech...');">Ficha</button></td>
                  </tr>
                  <tr>
                    <td><strong>PROD-002</strong></td>
                    <td><strong>Rosalía Tun Balam</strong></td>
                    <td>Champotón, Campeche</td>
                    <td>120.00 kg (Pendiente)</td>
                    <td><span class="badge badge-warning">Sin cuenta activa</span></td>
                    <td><button class="btn-secondary btn-sm">Vincular</button></td>
                  </tr>
                  <tr>
                    <td><strong>PROD-003</strong></td>
                    <td><strong>Jacinto Canul Noh</strong></td>
                    <td>Calkiní, Campeche</td>
                    <td>95.00 kg (Campaña 2025)</td>
                    <td><span class="badge badge-neutral">Archivado</span></td>
                    <td><button class="btn-secondary btn-sm">Ficha</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // O03: Recepción de Entregas (Organización)
    'O03': function (variant) {
      const isOffline = variant === 'offline' || variant === 'sin-conexion';

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Recepción de Entregas en Báscula</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Pesa, valida y acepta las aportaciones de los productores.</p>
            </div>
            <span class="badge badge-primary">Módulo de Acopio</span>
          </div>

          ${isOffline ? `
            <div class="notice-box notice-warning">
              <span>📡</span>
              <div>
                <strong>Modo Sin Conexión Activado</strong>
                <p>Las recepciones se guardarán provisionalmente en este dispositivo hasta recuperar conexión a internet.</p>
              </div>
            </div>
          ` : ''}

          <!-- Formulario de Pesaje -->
          <div class="card" style="margin-bottom: 24px;">
            <div class="card-header">
              <h3 class="card-title">Recepción de entrega remitida #ENT-2026-015</h3>
              <span class="badge badge-warning">Esperando confirmación</span>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label">Productor</label>
                <input type="text" class="form-control" value="Mateo Pech Chan (PROD-001)" readonly style="background: var(--surface-alt);">
              </div>

              <div class="form-group">
                <label class="form-label">Cantidad declarada por productor</label>
                <input type="text" class="form-control" value="100.00 kg" readonly style="background: var(--surface-alt);">
              </div>

              <div class="form-group">
                <label class="form-label">Peso recibido en báscula (kg) <span class="req">*</span></label>
                <input type="number" class="form-control" value="100.00" step="0.01" style="font-size: 16px; font-weight: 700;">
              </div>

              <div class="form-group">
                <label class="form-label">Báscula utilizada</label>
                <select class="form-control">
                  <option selected>Báscula de Piso Torrey 500kg (#02)</option>
                  <option>Báscula Mecánica #01</option>
                </select>
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line);">
              <button class="btn-danger btn-sm" type="button">Registrar diferencia</button>
              <button class="btn-primary" type="button" onclick="window.CooperaLote.showToast('Recepción de 100.00 kg aceptada en bodega'); window.CooperaLote.navigateTo('O04');">
                ✓ Aceptar recepción completa (100.00 kg)
              </button>
            </div>
          </div>
        </div>
      `;
    },

    // O04: Lotes y Trazabilidad (Organización)
    'O04': function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Detalle del Lote LOT-2026-MAYA-001</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Genealogía, aportaciones, movimientos y certificados asociados.</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('C01a');">🔗 Compartir QR</button>
              <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('O05');">Ver en Kardex</button>
            </div>
          </div>

          <!-- Resumen de Genealogía -->
          <div class="card" style="margin-bottom: 20px;">
            <div class="card-header">
              <h3 class="card-title">Composición y aportaciones de productores</h3>
              <span class="badge badge-success">Lote Homogéneo Chenes</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Productor</th>
                    <th>Entrega</th>
                    <th>Fecha</th>
                    <th>Aportación</th>
                    <th>% del Lote</th>
                    <th>Calidad / Humedad</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Mateo Pech Chan</strong></td>
                    <td>ENT-2026-015</td>
                    <td>05/Nov/2026</td>
                    <td><strong>100.00 kg</strong></td>
                    <td>100.00%</td>
                    <td>18.2% de humedad (Extra)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Estado Físico y Movimientos del Lote -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Volumen original</div>
              <div class="stat-value">100.00 <span class="unit">kg</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Despachado en ventas</div>
              <div class="stat-value">20.00 <span class="unit">kg</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Existencia actual</div>
              <div class="stat-value" style="color: var(--primary);">80.00 <span class="unit">kg</span></div>
            </div>
          </div>
        </div>
      `;
    },

    // O05: Inventario & Kardex (Organización)
    'O05': function (variant) {
      const isInsuf = variant === 'conflicto' || variant === 'saldo-insuficiente';

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Inventario y Movimientos (Kardex)</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Distingue existencia física, comprometido y disponible para ventas.</p>
            </div>
            <button class="btn-primary" onclick="alert('Registrar ajuste...');">+ Ajuste de Inventario</button>
          </div>

          ${isInsuf ? `
            <div class="notice-box notice-error">
              <span>🚫</span>
              <div>
                <strong>Saldo Insuficiente para la Salida</strong>
                <p>Se intentó despachar 90.00 kg cuando solo hay 80.00 kg disponibles. La operación no se confirmó.</p>
              </div>
            </div>
          ` : ''}

          <!-- Triple Saldo Obligatorio del Sistema -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">1. Existencia física en bodega</div>
              <div class="stat-value">80.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Pesaje real en almacén</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">2. Comprometido en pedidos</div>
              <div class="stat-value">0.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Sin apartados pendientes</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">3. Disponible para nuevas ventas</div>
              <div class="stat-value" style="color: var(--primary);">80.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Existencia menos compromisos</div>
            </div>
          </div>

          <!-- Kardex de Movimientos -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Bitácora de movimientos vinculados</h3>
              <span class="badge badge-neutral">Trazabilidad completa</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Origen / Vínculo</th>
                    <th>Antes</th>
                    <th>Cambio</th>
                    <th>Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>MOV-002</strong></td>
                    <td>05/Nov/2026</td>
                    <td><span class="badge badge-warning">Salida comercial</span></td>
                    <td>Pedido PED-2026-0042 (40 frascos 500g)</td>
                    <td>100.00 kg</td>
                    <td style="color: var(--error-ink); font-weight: 700;">-20.00 kg</td>
                    <td><strong>80.00 kg</strong></td>
                  </tr>
                  <tr>
                    <td><strong>MOV-001</strong></td>
                    <td>05/Nov/2026</td>
                    <td><span class="badge badge-success">Entrada acopio</span></td>
                    <td>Entrega ENT-2026-015 (Mateo Pech)</td>
                    <td>0.00 kg</td>
                    <td style="color: var(--primary); font-weight: 700;">+100.00 kg</td>
                    <td><strong>100.00 kg</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // O06: Evidencias (Organización)
    'O06': function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Archivo de Evidencias y Documentos</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Fotos de taras, actas de asamblea, análisis de laboratorio y remisiones.</p>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Evidencias del Lote LOT-2026-MAYA-001</h3>
              <button class="btn-primary btn-sm">+ Subir archivo</button>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Archivo</th>
                    <th>Tipo</th>
                    <th>Registro Asociado</th>
                    <th>Subido por</th>
                    <th>Estado de Revisión</th>
                    <th>Privacidad</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>ticket_bascula_015.jpg</strong></td>
                    <td>Foto de báscula</td>
                    <td>Entrega ENT-015</td>
                    <td>Operador Acopio</td>
                    <td><span class="badge badge-success">✓ Revisado</span></td>
                    <td>Privado</td>
                  </tr>
                  <tr>
                    <td><strong>analisis_ciad_lote1.pdf</strong></td>
                    <td>Laboratorio CIAD</td>
                    <td>Lote LOT-001</td>
                    <td>Ing. Calidad</td>
                    <td><span class="badge badge-success">✓ Aprobado</span></td>
                    <td>Público en QR</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // V01: Resumen Comercial (Ventas)
    'V01': function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">Resumen Comercial · Ventas</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Seguimiento independiente de pedidos, despachos y cobros registrados.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">
              + Nuevo Pedido Comercial
            </button>
          </div>

          <!-- Métricas Comerciales -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Pedidos por preparar</div>
              <div class="stat-value">0 <span class="unit">activos</span></div>
              <div class="stat-sub">Al día</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Entregas pendientes</div>
              <div class="stat-value">0.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Despachado al 100%</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Cobros por registrar</div>
              <div class="stat-value" style="color: var(--accent);">$1,800.00 <span class="unit">MXN</span></div>
              <div class="stat-sub">Saldo pendiente PED-2026-0042</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Ventas confirmadas mes</div>
              <div class="stat-value">$3,600.00 <span class="unit">MXN</span></div>
              <div class="stat-sub">Total facturado/acordado</div>
            </div>
          </div>

          <!-- Pedidos Recientes -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Pedidos recientes en curso</h3>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('V03');">Ver todos los pedidos →</button>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Cliente</th>
                    <th>Volumen / Detalle</th>
                    <th>Total</th>
                    <th>Estado Pedido</th>
                    <th>Estado Entrega</th>
                    <th>Estado Cobro</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>PED-2026-0042</strong></td>
                    <td>Boutique Orgánica Peninsular</td>
                    <td>40 frascos 500g (20.00 kg)</td>
                    <td><strong>$3,600.00 MXN</strong></td>
                    <td><span class="badge badge-success">Confirmado</span></td>
                    <td><span class="badge badge-success">✓ Entregado (20kg)</span></td>
                    <td><span class="badge badge-warning">Parcial ($1,800)</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // V02: Clientes (Ventas)
    'V02': function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Cartera de Clientes Comerciales</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Directorio de compradores, tiendas gourmet y acuerdos.</p>
            </div>
            <button class="btn-primary" onclick="alert('Alta de nuevo cliente...');">+ Registrar Cliente</button>
          </div>

          <div class="card">
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Tipo</th>
                    <th>Contacto</th>
                    <th>Ciudad</th>
                    <th>Pedidos Activos</th>
                    <th>Saldo por Cobrar</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Boutique Orgánica Peninsular</strong></td>
                    <td>Tienda Gourmet / Retail</td>
                    <td>Lic. Carlos Morales</td>
                    <td>Mérida, Yucatán</td>
                    <td>1 pedido (PED-0042)</td>
                    <td><strong style="color: var(--accent);">$1,800.00 MXN</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Distribuidora Miel del Sureste</strong></td>
                    <td>Mayorista</td>
                    <td>Ing. Sofia Rivas</td>
                    <td>Cancún, Q. Roo</td>
                    <td>0 activos</td>
                    <td>$0.00 MXN</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // V03: Pedidos (Ventas)
    'V03': function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Control de Pedidos Comerciales</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Tres estados independientes: Pedido, Entrega de inventario y Cobro.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">+ Nuevo Pedido</button>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <span class="view-code-tag">PED-2026-0042</span>
                <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">Boutique Orgánica Peninsular</span>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('V05');">📦 Ver Entrega</button>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('V06');">💵 Registrar Cobro</button>
              </div>
            </div>

            <!-- Desglose de Líneas de Pedido -->
            <div style="margin: 14px 0;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Concepto</th>
                    <th>Presentación</th>
                    <th>Equivalencia en kg</th>
                    <th>Precio Unitario</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Miel Multiflora Chenes Extra</strong></td>
                    <td>40 frascos de 500 g</td>
                    <td><strong>20.00 kg</strong> netos</td>
                    <td>$90.00 MXN</td>
                    <td><strong>$3,600.00 MXN</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Triple Estado del Pedido -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-top: 14px;">
              <div>
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">1. Estado de Pedido</div>
                <div style="margin-top: 4px;"><span class="badge badge-success">✓ Confirmado</span></div>
                <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Compromiso pactado</div>
              </div>

              <div>
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">2. Estado de Entrega Física</div>
                <div style="margin-top: 4px;"><span class="badge badge-success">✓ Entregado completo</span></div>
                <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">20.00 kg salieron de bodega</div>
              </div>

              <div>
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">3. Estado de Cobro</div>
                <div style="margin-top: 4px;"><span class="badge badge-warning">Parcial ($1,800.00)</span></div>
                <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Resta cobrar: $1,800.00 MXN</div>
              </div>
            </div>
          </div>
        </div>
      `;
    },

    // V04: Crear Pedido (Ventas)
    'V04': function (variant) {
      const isConflict = variant === 'conflicto';

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Crear Pedido Comercial</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Captura líneas, comprueba disponibilidad y reserva existencias.</p>
          </div>

          ${isConflict ? `
            <div class="notice-box notice-warning">
              <span>⚠️</span>
              <div>
                <strong>Disponibilidad cambiante durante la captura</strong>
                <p>El pedido requiere 20.00 kg y la disponibilidad bajó a 15.00 kg. Tu borrador se conserva para que ajustes las unidades.</p>
              </div>
            </div>
          ` : ''}

          <div class="card">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
              <div class="form-group">
                <label class="form-label">Cliente <span class="req">*</span></label>
                <select class="form-control">
                  <option selected>Boutique Orgánica Peninsular (Mérida)</option>
                  <option>Distribuidora Miel del Sureste (Cancún)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Fecha comprometida de entrega <span class="req">*</span></label>
                <input type="date" class="form-control" value="2026-11-10">
              </div>

              <div class="form-group">
                <label class="form-label">Disponibilidad en bodega</label>
                <input type="text" class="form-control" value="80.00 kg de Miel Multiflora" readonly style="background: var(--surface-alt); font-weight: 700;">
              </div>
            </div>

            <!-- Líneas del Pedido -->
            <div style="background: var(--surface-alt); padding: 16px; border-radius: var(--radius); margin-bottom: 20px;">
              <h4 style="font-size: 14px; font-weight: 750; color: var(--ink); margin-bottom: 12px;">Línea 1 · Presentación envasada</h4>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
                <div>
                  <label class="form-label">Cantidad (unidades)</label>
                  <input type="number" class="form-control" value="40">
                </div>
                <div>
                  <label class="form-label">Presentación</label>
                  <select class="form-control">
                    <option selected>Frasco de vidrio 500 g</option>
                    <option>Frasco de vidrio 1 kg</option>
                  </select>
                </div>
                <div>
                  <label class="form-label">Equivalencia automática</label>
                  <input type="text" class="form-control" value="20.00 kg" readonly style="background: var(--surface); font-weight: 700;">
                </div>
                <div>
                  <label class="form-label">Precio unitario (MXN)</label>
                  <input type="number" class="form-control" value="90.00" step="0.50">
                </div>
                <div>
                  <label class="form-label">Subtotal</label>
                  <input type="text" class="form-control" value="$3,600.00 MXN" readonly style="background: var(--surface); font-weight: 800; color: var(--primary);">
                </div>
              </div>
            </div>

            <!-- Resumen Final -->
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 16px; border-top: 1px solid var(--line); flex-wrap: wrap; gap: 12px;">
              <div>
                <span style="font-size: 14px; color: var(--muted);">Total comprometido: <strong>20.00 kg</strong> | Total a cobrar:</span>
                <span style="font-size: 22px; font-weight: 850; color: var(--ink); margin-left: 8px;">$3,600.00 MXN</span>
              </div>
              <div style="display: flex; gap: 10px;">
                <button class="btn-secondary" type="button" onclick="window.CooperaLote.navigateTo('V01');">Guardar borrador</button>
                <button class="btn-primary" type="button" onclick="window.CooperaLote.showToast('Pedido PED-2026-0042 confirmado. 20.00 kg comprometidos.'); window.CooperaLote.navigateTo('V03');">
                  ✓ Confirmar Pedido ($3,600.00)
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    },

    // V05: Preparar Entrega Comercial (Ventas)
    'V05': function (variant) {
      const isPartial = variant === 'parcial';

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Preparar Entrega y Despacho de Pedido</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Genera una única salida vinculada en Kardex y libera compromisos de existencias.</p>
          </div>

          ${isPartial ? `
            <div class="notice-box notice-warning">
              <span>📦</span>
              <div>
                <strong>Despacho Parcial Seleccionado</strong>
                <p>Se despacharán 20 unidades de 40 (10.00 kg). Las 20 restantes quedarán pendientes por entregar.</p>
              </div>
            </div>
          ` : ''}

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Salida de almacén para PED-2026-0042</h3>
              <span class="badge badge-primary">Boutique Orgánica Peninsular</span>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
              <div class="form-group">
                <label class="form-label">Lote asignado</label>
                <input type="text" class="form-control" value="LOT-2026-MAYA-001 (Chenes)" readonly style="background: var(--surface-alt); font-weight: 700;">
              </div>

              <div class="form-group">
                <label class="form-label">Cantidad a despachar</label>
                <input type="text" class="form-control" value="${isPartial ? '20 frascos (10.00 kg)' : '40 frascos de 500 g (20.00 kg)'}" readonly style="background: var(--surface-alt); font-weight: 700;">
              </div>

              <div class="form-group">
                <label class="form-label">Impacto en existencia física</label>
                <input type="text" class="form-control" value="100.00 kg → ${isPartial ? '90.00 kg' : '80.00 kg'}" readonly style="background: var(--surface-alt); font-weight: 800; color: var(--error-ink);">
              </div>
            </div>

            <div style="background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-bottom: 20px; font-size: 13px; color: var(--muted);">
              ℹ️ Al confirmar, el inventario se actualizará en O05 con una sola salida vinculada (MOV-002). No registra cobro automático de dinero.
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px;">
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('V03');">Cancelar</button>
              <button class="btn-primary" onclick="window.CooperaLote.showToast('Salida confirmada. 20.00 kg despachados.'); window.CooperaLote.navigateTo('V03');">
                ✓ Confirmar Salida y Generar Remisión
              </button>
            </div>
          </div>
        </div>
      `;
    },

    // V06: Registrar Cobro (Ventas)
    'V06': function (variant) {
      const isError = variant === 'conflicto' || variant === 'error';

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Registrar Cobro Recibido</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Registra pagos declarados de clientes. No altera existencias físicas de inventario.</p>
          </div>

          ${isError ? `
            <div class="notice-box notice-error">
              <span>⚠️</span>
              <div>
                <strong>Error en el importe capturado</strong>
                <p>El importe capturado ($2,000.00 MXN) supera el saldo pendiente del pedido ($1,800.00 MXN). Los datos se conservan.</p>
              </div>
            </div>
          ` : ''}

          <div class="card" style="max-width: 700px;">
            <div class="card-header">
              <div>
                <span class="view-code-tag">PED-2026-0042</span>
                <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">Boutique Orgánica Peninsular</span>
              </div>
              <span class="badge badge-warning">Saldo pendiente</span>
            </div>

            <!-- Resumen de Cuentas del Pedido -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-bottom: 20px; text-align: center;">
              <div>
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Total Pedido</div>
                <div style="font-size: 18px; font-weight: 850; color: var(--ink);">$3,600.00</div>
              </div>
              <div>
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Cobrado Antes</div>
                <div style="font-size: 18px; font-weight: 850; color: var(--primary);">$1,800.00</div>
              </div>
              <div>
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Saldo por Registrar</div>
                <div style="font-size: 18px; font-weight: 850; color: var(--accent);">$1,800.00</div>
              </div>
            </div>

            <!-- Formulario de Cobro -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label">Importe a registrar (MXN) <span class="req">*</span></label>
                <input type="number" class="form-control" value="${isError ? '2000.00' : '1800.00'}" step="0.50" style="font-size: 16px; font-weight: 700;">
              </div>

              <div class="form-group">
                <label class="form-label">Medio de pago declarado <span class="req">*</span></label>
                <select class="form-control">
                  <option selected>Transferencia Electrónica SPEI</option>
                  <option>Efectivo recibido en caja</option>
                  <option>Depósito bancario</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Fecha del cobro</label>
                <input type="date" class="form-control" value="2026-11-06">
              </div>

              <div class="form-group">
                <label class="form-label">Referencia / Folio bancario</label>
                <input type="text" class="form-control" value="SPEI-77491209">
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line);">
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('V03');">Cancelar</button>
              <button class="btn-primary" onclick="window.CooperaLote.showToast('Cobro de $1,800.00 MXN registrado. Saldo liquidado al 100%.'); window.CooperaLote.navigateTo('V03');">
                ✓ Registrar Cobro ($1,800.00 MXN)
              </button>
            </div>
          </div>
        </div>
      `;
    },

    // C01a: Compartir Lote
    'C01a': function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Compartir Lote y Configurar QR Público</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Elige qué datos son visibles para el consumidor. Precios y datos personales no se publican.</p>
          </div>

          <div class="card" style="max-width: 800px;">
            <div class="card-header">
              <h3 class="card-title">Lote LOT-2026-MAYA-001 · Miel Chenes Extra</h3>
              <span class="badge badge-success">Publicación Activa</span>
            </div>

            <div style="display: flex; gap: 24px; flex-wrap: wrap; margin-bottom: 20px;">
              <div style="flex: 1; min-width: 260px;">
                <h4 style="font-size: 14px; font-weight: 750; margin-bottom: 12px; color: var(--ink);">Campos autorizados para el QR:</h4>
                <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13.5px;">
                  <label><input type="checkbox" checked disabled> Nombre de la Cooperativa (Mayab)</label>
                  <label><input type="checkbox" checked disabled> Tipo de floración (Multiflora Tajonal)</label>
                  <label><input type="checkbox" checked disabled> Región geográfica general (Chenes, Camp.)</label>
                  <label><input type="checkbox" checked> Resultado de humedad de laboratorio (18.2%)</label>
                  <label><input type="checkbox" disabled> <em>Contactos personales (Protegidos)</em></label>
                  <label><input type="checkbox" disabled> <em>Precios y acuerdos comerciales (Privados)</em></label>
                </div>
              </div>

              <div style="width: 180px; text-align: center; background: var(--surface-alt); padding: 16px; border-radius: var(--radius);">
                <div style="font-size: 60px; line-height: 1;">📱</div>
                <div style="font-size: 12px; font-weight: 700; color: var(--ink); margin-top: 8px;">QR de Consulta</div>
                <button class="btn-secondary btn-sm" style="margin-top: 10px; width: 100%;" onclick="window.CooperaLote.navigateTo('C01b');">
                  Ver como visitante →
                </button>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; pt-3; border-top: 1px solid var(--line);">
              <button class="btn-danger btn-sm">Retirar publicación del QR</button>
              <button class="btn-primary btn-sm" onclick="window.CooperaLote.showToast('Enlace de consulta copiado al portapapeles');">
                📋 Copiar enlace público
              </button>
            </div>
          </div>
        </div>
      `;
    },

    // C01b: Consulta Pública QR (Vista Visitante)
    'C01b': function () {
      return `
        <div style="max-width: 500px; margin: 10px auto; width: 100%;">
          <div class="card" style="padding: 28px 22px; border-top: 5px solid var(--accent);">
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="font-size: 32px; color: var(--accent);">⬡</span>
              <h2 style="font-size: 22px; font-weight: 800; color: var(--ink); margin-top: 4px;">CooperaLote · Trazabilidad</h2>
              <span class="badge badge-success" style="margin-top: 6px;">Lote Verificado por Cooperativa</span>
            </div>

            <div style="background: var(--surface-alt); padding: 16px; border-radius: var(--radius); margin-bottom: 20px;">
              <div style="font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Identificador del Frasco</div>
              <div style="font-size: 20px; font-weight: 850; color: var(--ink); margin-top: 2px;">LOT-2026-MAYA-001</div>
              <div style="font-size: 13px; color: var(--muted); margin-top: 4px;">Miel Pura Multiflora de Selva Maya</div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 14px; font-size: 13.5px; border-bottom: 1px solid var(--line); padding-bottom: 18px; margin-bottom: 18px;">
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--muted);">Organización productora:</span>
                <strong>Organización Demo del Mayab</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--muted);">Región de procedencia:</span>
                <strong>Los Chenes, Campeche, México</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--muted);">Floración principal:</span>
                <strong>Tajonal y Dzidzilché silvestre</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--muted);">Cosecha declarada:</span>
                <strong>Noviembre 2026</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--muted);">Humedad en laboratorio:</span>
                <strong style="color: var(--primary);">18.2% (Excelente conservación)</strong>
              </div>
            </div>

            <p style="font-size: 12px; color: var(--muted); text-align: center; line-height: 1.4;">
              Esta información ha sido declarada y respaldada por los apicultores de la cooperativa mediante registros de acopio y análisis de laboratorio.
            </p>
          </div>
        </div>
      `;
    },

    // C02: Pendientes y Conflictos (Offline)
    'C02': function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Cola de Registros Pendientes en Dispositivo</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Información capturada sin conexión. Todavía no afecta los saldos generales hasta sincronizar.</p>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Registros locales por sincronizar</h3>
              <span class="badge badge-warning">2 pendientes</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Ref. Temporal</th>
                    <th>Tipo de Registro</th>
                    <th>Captura Local</th>
                    <th>Hora</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>BORR-091</strong></td>
                    <td>Recepción en campo</td>
                    <td>100.00 kg de Don Mateo</td>
                    <td>Hoy, 09:15 AM</td>
                    <td><span class="badge badge-warning">En cola local</span></td>
                    <td><button class="btn-primary btn-sm">Sincronizar ahora</button></td>
                  </tr>
                  <tr>
                    <td><strong>BORR-092</strong></td>
                    <td>Cosecha Apiario 4</td>
                    <td>50.00 kg Miel</td>
                    <td>Ayer, 05:40 PM</td>
                    <td><span class="badge badge-warning">En cola local</span></td>
                    <td><button class="btn-primary btn-sm">Sincronizar ahora</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // C03a: Reportes
    'C03a': function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Reportes de Trazabilidad y Balance</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Exportaciones certificadas con marca de demostración.</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.showToast('Generando CSV...');">📊 Exportar CSV</button>
              <button class="btn-primary btn-sm" onclick="window.CooperaLote.showToast('Descargando Reporte PDF...');">📄 Exportar PDF</button>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Balance Operativo · Campaña Noviembre 2026</h3>
              <span class="badge badge-neutral">Datos ficticios demostrativos</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 14px;">
              <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
                <span>Total kilos acopiados (Entrada):</span>
                <strong>100.00 kg</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
                <span>Total kilos envasados y despachados (Salida):</span>
                <strong>-20.00 kg</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
                <span>Existencia neta en bodega al corte:</span>
                <strong style="color: var(--primary);">80.00 kg</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 10px 0;">
                <span>Importes cobrados registrados:</span>
                <strong>$1,800.00 MXN de $3,600.00 MXN</strong>
              </div>
            </div>
          </div>
        </div>
      `;
    },

    // C03b: Historial / Auditoría
    'C03b': function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Bitácora de Historial y Auditoría</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Registro cronológico inmutable de operaciones realizadas.</p>
          </div>

          <div class="card">
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Fecha y Hora</th>
                    <th>Usuario</th>
                    <th>Acción</th>
                    <th>Objeto / Folio</th>
                    <th>Motivo / Cambio</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>05/Nov/2026 12:40</td>
                    <td>Admin Comercial</td>
                    <td>Cobro registrado</td>
                    <td>PED-2026-0042</td>
                    <td>Cobro parcial $1,800.00 MXN recibido por SPEI</td>
                  </tr>
                  <tr>
                    <td>05/Nov/2026 11:20</td>
                    <td>Encargado Almacén</td>
                    <td>Salida comercial</td>
                    <td>MOV-002 (LOT-001)</td>
                    <td>Despacho 40 frascos 500g (20 kg) a Boutique Orgánica</td>
                  </tr>
                  <tr>
                    <td>05/Nov/2026 09:30</td>
                    <td>Operador Báscula</td>
                    <td>Recepción confirmada</td>
                    <td>ENT-2026-015</td>
                    <td>Aceptados 100.00 kg de Mateo Pech en tanque A</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // G01: Equipo y Permisos
    'G01': function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Equipo y Permisos del Espacio</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Administrar accesos es una responsabilidad adicional, no el perfil universal.</p>
            </div>
            <button class="btn-primary" onclick="alert('Invitar integrante...');">+ Invitar Integrante</button>
          </div>

          <div class="card">
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Responsabilidad</th>
                    <th>Alcance de Tareas</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Mateo Pech Chan</strong></td>
                    <td>mateo.pech@apicola.demo</td>
                    <td>Productor Integrante</td>
                    <td>Registros y cosechas propias</td>
                    <td><span class="badge badge-success">Activo</span></td>
                  </tr>
                  <tr>
                    <td><strong>Ing. Laura Canché</strong></td>
                    <td>laura.canche@mayab.demo</td>
                    <td>Operación de Acopio</td>
                    <td>Recepción en báscula, lotes e inventario</td>
                    <td><span class="badge badge-success">Activo</span></td>
                  </tr>
                  <tr>
                    <td><strong>Carlos Morales</strong></td>
                    <td>carlos.ventas@mayab.demo</td>
                    <td>Comercial / Ventas</td>
                    <td>Clientes, pedidos y registro de cobros</td>
                    <td><span class="badge badge-success">Activo</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    // G02: Preferencias y Ayuda
    'G02': function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Preferencias del Espacio y Ayuda</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Unidades de medida, moneda, zona horaria y guías de uso.</p>
          </div>

          <div class="card" style="max-width: 700px;">
            <div class="card-header">
              <h3 class="card-title">Configuración Regional</h3>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label">Unidad de masa predeterminada</label>
                <select class="form-control">
                  <option selected>Kilogramos (kg)</option>
                  <option>Libras (lb)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Moneda</label>
                <select class="form-control">
                  <option selected>Peso Mexicano (MXN $)</option>
                  <option>Dólar Estadounidense (USD $)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Zona horaria</label>
                <select class="form-control">
                  <option selected>Zona Sureste (Cancún / Chetumal, GMT-5)</option>
                  <option>Centro de México (GMT-6)</option>
                </select>
              </div>
            </div>

            <div style="margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); display: flex; justify-content: flex-end;">
              <button class="btn-primary" onclick="window.CooperaLote.showToast('Preferencias guardadas');">Guardar preferencias</button>
            </div>
          </div>
        </div>
      `;
    }
  };

  // ==========================================
  // 5. MOTOR DE CONTROLADORES Y RENDERER
  // ==========================================
  function renderSidebar() {
    const roleConfig = ROLE_NAV[appState.currentRole] || ROLE_NAV.productor;
    const roleBadge = document.getElementById('sidebarRoleBadge');
    const navList = document.getElementById('sidebarNavList');
    const workspaceName = document.getElementById('currentWorkspaceName');

    if (roleBadge) {
      roleBadge.innerHTML = `<span>${roleConfig.icon}</span> <span>${roleConfig.roleTitle}</span>`;
    }
    if (workspaceName) {
      workspaceName.textContent = roleConfig.workspaceName;
    }

    if (navList) {
      navList.innerHTML = '';
      roleConfig.items.forEach(item => {
        const li = document.createElement('li');
        const isActive = item.id === appState.currentScreen;
        li.innerHTML = `
          <button class="nav-item-btn ${isActive ? 'active' : ''}" data-screen="${item.id}" type="button">
            <div class="nav-item-left">
              <span style="font-size: 16px;">${item.icon}</span>
              <span>${item.title}</span>
            </div>
            <span class="nav-code-badge">${item.id}</span>
          </button>
        `;
        li.querySelector('button').addEventListener('click', () => {
          navigateTo(item.id);
        });
        navList.appendChild(li);
      });
    }
  }

  function renderMobileNav() {
    const roleConfig = ROLE_NAV[appState.currentRole] || ROLE_NAV.productor;
    const mobileBottomNav = document.getElementById('mobileBottomNav');
    if (!mobileBottomNav) return;

    mobileBottomNav.innerHTML = '';
    const mainItems = roleConfig.items.slice(0, 4);

    mainItems.forEach(item => {
      const isActive = item.id === appState.currentScreen;
      const btn = document.createElement('button');
      btn.className = `mobile-nav-btn ${isActive ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="mobile-nav-icon">${item.icon}</span>
        <span>${item.title.split(' ')[0]}</span>
      `;
      btn.addEventListener('click', () => navigateTo(item.id));
      mobileBottomNav.appendChild(btn);
    });

    const moreBtn = document.createElement('button');
    moreBtn.className = 'mobile-nav-btn';
    moreBtn.innerHTML = `
      <span class="mobile-nav-icon">☰</span>
      <span>Más</span>
    `;
    moreBtn.addEventListener('click', () => {
      document.getElementById('appSidebar').classList.toggle('mobile-open');
    });
    mobileBottomNav.appendChild(moreBtn);
  }

  function renderCurrentScreen() {
    const stage = document.getElementById('viewContainer');
    const screenTitle = document.getElementById('currentScreenTitle');
    const screenCode = document.getElementById('currentScreenCode');
    const screenPurpose = document.getElementById('currentScreenPurpose');
    const mockupBtn = document.getElementById('btnViewMockup');

    const renderer = SCREEN_RENDERERS[appState.currentScreen];
    
    // Obtener metadatos
    let currentItem = null;
    for (const r in ROLE_NAV) {
      const found = ROLE_NAV[r].items.find(i => i.id === appState.currentScreen);
      if (found) { currentItem = found; break; }
    }

    if (screenTitle && currentItem) screenTitle.textContent = currentItem.title;
    if (screenCode) screenCode.textContent = appState.currentScreen;
    if (screenPurpose && currentItem) screenPurpose.textContent = currentItem.desc;

    // Actualizar botón de mockup
    if (mockupBtn) {
      const hasMockup = !!MOCKUP_FILES[appState.currentScreen];
      mockupBtn.style.display = hasMockup ? 'inline-flex' : 'none';
    }

    // Para pantallas de acceso A01 y A02, ocultar la barra de encabezado de prototipo para lucir su propio diseño
    const viewHeader = document.querySelector('.view-header-bar');
    if (viewHeader) {
      viewHeader.style.display = (appState.currentScreen === 'A01' || appState.currentScreen === 'A02') ? 'none' : 'flex';
    }

    if (stage && renderer) {
      stage.innerHTML = renderer(appState.currentVariant);
    } else if (stage) {
      stage.innerHTML = `
        <div class="card" style="padding: 30px; text-align: center;">
          <h3>Vista en construcción (${appState.currentScreen})</h3>
          <p style="color: var(--muted); margin-top: 8px;">Selecciona otra vista en el menú lateral.</p>
        </div>
      `;
    }

    renderSidebar();
    renderMobileNav();
  }

  function navigateTo(screenId) {
    appState.currentScreen = screenId;
    
    // Verificar si el rol actual contiene esta pantalla; de lo contrario, cambiar al rol correspondiente
    let targetRole = null;
    for (const roleKey in ROLE_NAV) {
      if (ROLE_NAV[roleKey].items.some(i => i.id === screenId)) {
        targetRole = roleKey;
        break;
      }
    }
    if (targetRole && targetRole !== appState.currentRole) {
      appState.currentRole = targetRole;
      const roleSelect = document.getElementById('globalRoleSelector');
      if (roleSelect) roleSelect.value = targetRole;
    }

    renderCurrentScreen();

    // Actualizar parámetro en la URL para enlaces directos e incrustaciones
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('screen', screenId);
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}

    // En móviles, cerrar el sidebar si estaba abierto
    document.getElementById('appSidebar')?.classList.remove('mobile-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setRole(roleKey) {
    if (!ROLE_NAV[roleKey]) return;
    appState.currentRole = roleKey;
    appState.currentScreen = ROLE_NAV[roleKey].defaultScreen;
    
    const roleSelect = document.getElementById('globalRoleSelector');
    if (roleSelect) roleSelect.value = roleKey;

    renderCurrentScreen();
  }

  function setDeviceMode(mode) {
    appState.deviceMode = mode;
    const wrapper = document.getElementById('viewportWrapper');
    const btnDesktop = document.getElementById('btnDeviceDesktop');
    const btnMobile = document.getElementById('btnDeviceMobile');

    if (mode === 'mobile') {
      wrapper?.classList.add('mode-mobile');
      btnMobile?.classList.add('active');
      btnDesktop?.classList.remove('active');
    } else {
      wrapper?.classList.remove('mode-mobile');
      btnDesktop?.classList.add('active');
      btnMobile?.classList.remove('active');
    }
  }

  function setVariant(variantKey) {
    appState.currentVariant = variantKey;
    const variantSelect = document.getElementById('screenStateSelector');
    if (variantSelect) variantSelect.value = variantKey;
    renderCurrentScreen();
  }

  // ==========================================
  // 6. MOTOR DEL PERSONALIZADOR DE COLORES
  // ==========================================
  function applyTheme(themeKey) {
    const preset = THEME_PRESETS[themeKey];
    if (!preset) return;

    appState.activeTheme = themeKey;
    appState.customVars = { ...preset.vars };

    // Inyectar variables en :root
    for (const [varName, val] of Object.entries(preset.vars)) {
      document.documentElement.style.setProperty(varName, val);
    }

    // Actualizar controles en el Customizer Drawer
    updateCustomizerControls();

    // Actualizar tarjetas activas
    document.querySelectorAll('.preset-card').forEach(card => {
      card.classList.toggle('active', card.dataset.preset === themeKey);
    });

    // Guardar en localStorage
    saveThemeToStorage();
    showToast(`Tema "${preset.name}" aplicado`);
  }

  function setSingleColorVar(varName, value) {
    appState.customVars[varName] = value;
    document.documentElement.style.setProperty(varName, value);

    // Si modificamos fondo o primario, calcular hover y derivados
    if (varName === '--primary') {
      // Oscurecer un poco para hover
      document.documentElement.style.setProperty('--primary-hover', adjustBrightness(value, -20));
    }

    // Sincronizar inputs
    const colorInput = document.querySelector(`input[type="color"][data-var="${varName}"]`);
    const textInput = document.querySelector(`input[type="text"][data-var="${varName}"]`);
    if (colorInput) colorInput.value = value;
    if (textInput) textInput.value = value.toUpperCase();

    saveThemeToStorage();
    checkContrastRatio();
  }

  function updateCustomizerControls() {
    const currentVars = { ...THEME_PRESETS.mayab.vars, ...appState.customVars };

    document.querySelectorAll('.color-picker-input-group').forEach(group => {
      const colorInput = group.querySelector('input[type="color"]');
      const textInput = group.querySelector('input[type="text"]');
      const varName = colorInput?.dataset.var;

      if (varName && currentVars[varName]) {
        colorInput.value = currentVars[varName];
        if (textInput) textInput.value = currentVars[varName].toUpperCase();
      }
    });

    // Actualizar sliders y selectores
    const radiusInput = document.getElementById('customRadius');
    if (radiusInput && currentVars['--radius']) {
      radiusInput.value = parseInt(currentVars['--radius'], 10) || 10;
      document.getElementById('customRadiusVal').textContent = currentVars['--radius'];
    }

    const fontSelect = document.getElementById('customFont');
    if (fontSelect && currentVars['--font-sans']) {
      fontSelect.value = currentVars['--font-sans'];
    }

    checkContrastRatio();
  }

  function adjustBrightness(hex, percent) {
    let num = parseInt(hex.replace('#', ''), 16);
    let amt = Math.round(2.55 * percent);
    let R = (num >> 16) + amt;
    let G = (num >> 8 & 0x00FF) + amt;
    let B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
  }

  // Calculador de contraste WCAG en vivo
  function checkContrastRatio() {
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#163C35';
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#F8F6EF';
    const ratioBadge = document.getElementById('wcagRatioBadge');

    if (!ratioBadge) return;

    const r = calculateContrastRatio(ink, bg);
    const passesAA = r >= 4.5;
    ratioBadge.textContent = `${r.toFixed(1)}:1 (${passesAA ? 'Cumple WCAG AA ✓' : 'Bajo contraste ⚠️'})`;
    ratioBadge.className = `badge ${passesAA ? 'badge-success' : 'badge-warning'}`;
  }

  function getLuminance(hex) {
    const rgb = parseInt(hex.replace('#', ''), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    const a = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }

  function calculateContrastRatio(hex1, hex2) {
    try {
      const lum1 = getLuminance(hex1);
      const lum2 = getLuminance(hex2);
      const brightest = Math.max(lum1, lum2);
      const darkest = Math.min(lum1, lum2);
      return (brightest + 0.05) / (darkest + 0.05);
    } catch (e) {
      return 5.0;
    }
  }

  function saveThemeToStorage() {
    localStorage.setItem('cooperalote_theme', JSON.stringify({
      activeTheme: appState.activeTheme,
      customVars: appState.customVars
    }));
  }

  function loadThemeFromStorage() {
    try {
      const saved = localStorage.getItem('cooperalote_theme');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customVars) {
          appState.activeTheme = parsed.activeTheme || 'mayab';
          appState.customVars = parsed.customVars;
          for (const [varName, val] of Object.entries(parsed.customVars)) {
            document.documentElement.style.setProperty(varName, val);
          }
        }
      }
    } catch (e) {
      console.warn('No se pudo cargar tema de storage', e);
    }
  }

  function copyCssVariables() {
    const currentVars = { ...THEME_PRESETS.mayab.vars, ...appState.customVars };
    let cssText = `/* CooperaLote v2 · Variables de Tema Personalizadas */\n:root {\n`;
    for (const [key, val] of Object.entries(currentVars)) {
      cssText += `  ${key}: ${val};\n`;
    }
    cssText += `}\n`;

    navigator.clipboard.writeText(cssText).then(() => {
      showToast('¡Variables CSS copiadas al portapapeles!');
    }).catch(() => {
      prompt('Copia tus variables CSS manualmente:', cssText);
    });
  }

  function showToast(msg) {
    const toast = document.getElementById('appToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  function openMockupModal() {
    const modal = document.getElementById('mockupModal');
    const img = document.getElementById('mockupModalImg');
    const title = document.getElementById('mockupModalTitle');
    const file = MOCKUP_FILES[appState.currentScreen];

    if (!modal || !img || !file) return;

    img.src = file;
    if (title) title.textContent = `Mockup Original: ${appState.currentScreen} (${file.split('/').pop()})`;
    modal.classList.add('open');
  }

  function closeMockupModal() {
    document.getElementById('mockupModal')?.classList.remove('open');
  }

  // ==========================================
  // 7. INICIALIZACIÓN DE EVENTOS Y VISTAS
  // ==========================================
  function init() {
    loadThemeFromStorage();

    // Selector de rol en cabecera
    const roleSelect = document.getElementById('globalRoleSelector');
    roleSelect?.addEventListener('change', (e) => setRole(e.target.value));

    // Selector de dispositivo
    document.getElementById('btnDeviceDesktop')?.addEventListener('click', () => setDeviceMode('desktop'));
    document.getElementById('btnDeviceMobile')?.addEventListener('click', () => setDeviceMode('mobile'));

    // Selector de estado / variante
    document.getElementById('screenStateSelector')?.addEventListener('change', (e) => setVariant(e.target.value));

    // Customizer Drawer Toggles
    const customizerToggle = document.getElementById('btnToggleThemeCustomizer');
    const drawer = document.getElementById('themeDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const closeDrawerBtn = document.getElementById('btnCloseDrawer');

    function openDrawer() {
      drawer?.classList.add('open');
      backdrop?.classList.add('open');
      updateCustomizerControls();
    }

    function closeDrawer() {
      drawer?.classList.remove('open');
      backdrop?.classList.remove('open');
    }

    customizerToggle?.addEventListener('click', openDrawer);
    closeDrawerBtn?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);

    // Eventos de Presets en Customizer
    document.querySelectorAll('.preset-card').forEach(card => {
      card.addEventListener('click', () => {
        applyTheme(card.dataset.preset);
      });
    });

    // Eventos de Color Pickers
    document.querySelectorAll('.color-picker-input-group').forEach(group => {
      const colorInput = group.querySelector('input[type="color"]');
      const textInput = group.querySelector('input[type="text"]');
      const varName = colorInput?.dataset.var;

      colorInput?.addEventListener('input', (e) => {
        setSingleColorVar(varName, e.target.value);
      });

      textInput?.addEventListener('change', (e) => {
        let val = e.target.value.trim();
        if (!val.startsWith('#')) val = '#' + val;
        if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
          setSingleColorVar(varName, val);
        }
      });
    });

    // Slider de Radio
    const radiusInput = document.getElementById('customRadius');
    radiusInput?.addEventListener('input', (e) => {
      const val = `${e.target.value}px`;
      document.getElementById('customRadiusVal').textContent = val;
      setSingleColorVar('--radius', val);
      setSingleColorVar('--radius-lg', `${parseInt(e.target.value, 10) + 4}px`);
    });

    // Selector de Tipografía
    document.getElementById('customFont')?.addEventListener('change', (e) => {
      setSingleColorVar('--font-sans', e.target.value);
    });

    // Botones de exportar y restaurar
    document.getElementById('btnCopyCssVars')?.addEventListener('click', copyCssVariables);
    document.getElementById('btnResetTheme')?.addEventListener('click', () => {
      localStorage.removeItem('cooperalote_theme');
      applyTheme('mayab');
    });

    // Modal de comparación de mockups
    document.getElementById('btnViewMockup')?.addEventListener('click', openMockupModal);
    document.getElementById('btnCloseMockupModal')?.addEventListener('click', closeMockupModal);
    document.getElementById('mockupModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'mockupModal') closeMockupModal();
    });

    // Toggle móvil del sidebar
    document.getElementById('btnToggleSidebar')?.addEventListener('click', () => {
      document.getElementById('appSidebar')?.classList.toggle('mobile-open');
    });

    // Procesar parámetros de URL (para previsualizaciones directas e incrustación en la galería)
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const isEmbed = urlParams.get('embed') === '1' || urlParams.get('embed') === 'true';
      if (isEmbed) {
        document.body.classList.add('is-embedded');
      }

      const screenParam = urlParams.get('screen') || window.location.hash.replace('#/', '').replace('#', '');
      if (screenParam && (SCREEN_RENDERERS[screenParam] || MOCKUP_FILES[screenParam])) {
        appState.currentScreen = screenParam;
        // Sincronizar rol correspondiente
        for (const roleKey in ROLE_NAV) {
          if (ROLE_NAV[roleKey].items.some(i => i.id === screenParam)) {
            appState.currentRole = roleKey;
            const roleSelect = document.getElementById('globalRoleSelector');
            if (roleSelect) roleSelect.value = roleKey;
            break;
          }
        }
      }

      const deviceParam = urlParams.get('device');
      if (deviceParam === 'mobile' || deviceParam === 'desktop') {
        setDeviceMode(deviceParam);
      }
    } catch (e) {
      console.warn('Error al leer parámetros URL', e);
    }

    // Render inicial
    renderCurrentScreen();
    updateCustomizerControls();
  }

  // Exportar API global para interacciones inline en vistas
  window.CooperaLote = {
    navigateTo,
    setRole,
    setVariant,
    setDeviceMode,
    applyTheme,
    showToast,
    openMockupModal
  };

  // Iniciar al cargar el DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

