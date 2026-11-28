/**
 * CooperaLote - Pantallas de Autenticación y Acceso
 * A01: Acceso / Login (Diseño Split con Panal 3D y Glifos Mayas)
 * A02: Selector Maestro de Espacios de Trabajo
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};
  CooperaLote.SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS || {};

  const getStore = () => CooperaLote.getStore();
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);

CooperaLote.SCREEN_RENDERERS['A01'] = function (variant) {
      const isError = variant === 'conflicto' || variant === 'error';
      return `
        <div class="login-split-wrapper">
          <!-- Columna Izquierda: Panel Institucional en Verde Jade con Glifos y Propuesta de Valor Fiel -->
          <div class="login-brand-pane">
            <div class="login-brand-pane-inner">
              <div class="login-brand-tag">
                <svg viewBox="0 0 24 24" class="login-hex-svg" fill="none" stroke="#E5C365" stroke-width="2.2" stroke-linejoin="round">
                  <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                  <circle cx="12" cy="12.5" r="3" fill="#E5C365"/>
                </svg>
                <span>CooperaLote · Versión 2</span>
              </div>

              <h2 class="login-brand-title">Trazabilidad apícola certificada de la colmena a la exportación</h2>
              <p class="login-brand-desc">Plataforma peninsular de pesaje, acopio y liquidación transparente para apicultores y organizaciones cooperativas.</p>

              <div class="login-feature-list">
                <div class="login-feature-item">
                  <div class="login-feature-icon-circle">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <div class="login-feature-info">
                    <strong>Control de cosecha en colmena</strong>
                    <p>Registra apiarios, floraciones y kilogramos propios aún sin señal celular.</p>
                  </div>
                </div>

                <div class="login-feature-item">
                  <div class="login-feature-icon-circle">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <div class="login-feature-info">
                    <strong>Certificación física en báscula de acopio</strong>
                    <p>Comprobantes foliados con conciliación de peso en tiempo real.</p>
                  </div>
                </div>

                <div class="login-feature-item">
                  <div class="login-feature-icon-circle">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <div class="login-feature-info">
                    <strong>Trazabilidad botánica verificable</strong>
                    <p>Historial transparente de floración y calidad de miel para el comprador final.</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="login-brand-footer">
              <div class="login-location-pill">
                <span>Red Peninsular de Cooperativas Apícolas · México</span>
              </div>
            </div>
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
                <h1 class="login-form-title">Acceso al sistema</h1>
                <p class="login-form-subtitle">Entra con tu cuenta registrada para acceder a tus espacios apícolas.</p>
              </div>

              ${isError ? `
                <div class="notice-box notice-error" style="margin-bottom: 18px;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;">
                    <circle cx="12" cy="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <div>
                    <strong>Correo o contraseña incorrectos</strong>
                    <p style="margin-top: 2px; font-size: 12.5px;">Revisa tus datos e inténtalo de nuevo.</p>
                  </div>
                </div>
              ` : ''}

              <form onsubmit="event.preventDefault(); window.CooperaLote.navigateTo('A02');">
                <div class="login-input-field">
                  <label class="form-label" for="loginEmailField">
                    <span>Correo o teléfono registrado</span>
                  </label>
                  <input type="text" id="loginEmailField" class="form-control" placeholder="apicultor@cooperativa.mx" autocomplete="username" required>
                </div>

                <div class="login-input-field">
                  <label class="form-label" for="loginPasswordField">
                    <span>Contraseña</span>
                    <a href="#" style="color: var(--primary); font-weight: 600; font-size: 12px; text-decoration: none;" onclick="window.CooperaLote.showToast('Te enviamos un enlace a tu correo para restablecer tu contraseña'); return false;">
                      ¿Olvidaste tu contraseña?
                    </a>
                  </label>
                  <input type="password" id="loginPasswordField" class="form-control" placeholder="Ingresa tu contraseña" autocomplete="current-password" required>
                  <button type="button" class="password-toggle-btn" onclick="const f = document.getElementById('loginPasswordField'); const isPass = f.type === 'password'; f.type = isPass ? 'text' : 'password'; this.querySelector('span').textContent = isPass ? 'Ocultar' : 'Mostrar';">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <span>Mostrar</span>
                  </button>
                </div>

                <button type="submit" class="login-submit-btn">
                  <span>Entrar a mis espacios</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </form>

              <!-- Perfiles de prueba guiados -->
              <div class="login-divider">
                <span>O EXPLORAR CON PERFIL DEMO:</span>
              </div>

              <div class="demo-roles-pills">
                <button type="button" class="demo-role-pill" onclick="window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P01');" title="Entrar como Productor apícola">
                  <svg viewBox="0 0 24 24">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>Productor</span>
                </button>
                <button type="button" class="demo-role-pill" onclick="window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O01');" title="Entrar como Operador de Centro de Acopio">
                  <svg viewBox="0 0 24 24">
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                    <line x1="9" y1="22" x2="9" y2="22.01"></line>
                    <line x1="15" y1="22" x2="15" y2="22.01"></line>
                    <line x1="9" y1="6" x2="9" y2="6.01"></line>
                    <line x1="15" y1="6" x2="15" y2="6.01"></line>
                    <line x1="9" y1="10" x2="9" y2="10.01"></line>
                    <line x1="15" y1="10" x2="15" y2="10.01"></line>
                  </svg>
                  <span>Acopio Org</span>
                </button>
                <button type="button" class="demo-role-pill" onclick="window.CooperaLote.setRole('comercial'); window.CooperaLote.navigateTo('V01');" title="Entrar como Responsable Comercial">
                  <svg viewBox="0 0 24 24">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                  <span>Ventas</span>
                </button>
              </div>
            </div>

            <div class="login-form-footer">
              <a href="#" style="color: var(--muted); text-decoration: none;" onclick="window.CooperaLote.showToast('Soporte técnico: contacto@cooperalote.mx'); return false;">¿Tienes problemas para entrar? Contáctanos</a>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['A02'] = function () {
      const store = getStore();
      return `
        <div class="space-selector-screen-wrapper">
          <div class="space-selector-master-card">
            <!-- Barra Superior del Panel -->
            <div class="space-master-topbar">
              <div class="space-master-brand">
                <div class="space-master-logo-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#C59B27" stroke-width="2.2" stroke-linejoin="round">
                    <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                    <circle cx="12" cy="12.5" r="3" fill="#C59B27"/>
                  </svg>
                </div>
                <div class="space-master-brand-name">CooperaLote</div>
              </div>

              <div class="space-master-top-actions">
                <button type="button" class="btn-guide-trigger" onclick="window.CooperaLote.openApicolaGuideModal();" style="height: 32px; padding: 0 10px; font-size: 12px;" title="Abrir guía paso a paso">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <span>¿Cómo funciona?</span>
                </button>

                <button type="button" class="space-change-account-btn" onclick="window.CooperaLote.navigateTo('A01');">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  <span>Cambiar de cuenta</span>
                </button>

                <div class="space-master-date-pill">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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

            <!-- Banner Guiado Amigable para el Productor -->
            <div class="guide-offline-banner" style="margin-bottom: 20px; cursor: pointer; border-radius: 10px;" onclick="window.CooperaLote.openApicolaGuideModal();">
              <div style="width: 36px; height: 36px; border-radius: 50%; background: #0F3D30; color: #E5C365; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 16px;">
                🧭
              </div>
              <div style="flex: 1;">
                <strong style="color: #0F3D30; font-size: 14px;">¿Cómo funciona CooperaLote? Guía paso a paso</strong>
                <p style="margin: 2px 0 0 0; font-size: 12.5px; color: #475569;">
                  Toca aquí para ver el recorrido de tu miel: desde la colmena en el monte hasta la báscula y tu comprobante oficial.
                </p>
              </div>
              <span style="font-size: 12.5px; font-weight: 750; color: #0F3D30; white-space: nowrap;">Ver guía →</span>
            </div>

            <!-- Sección: Espacios Activos con punto ámbar (Fiel a Imagen 3) -->
            <div class="space-section-indicator">
              <span class="space-section-dot"></span>
              <span>ESPACIOS ACTIVOS</span>
            </div>

            <!-- Tarjeta 1: Mi Producción Personal (Verde Jade Peninsular con Icono Llave) -->
            <div class="space-row-card">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="8" cy="15" r="4"></circle>
                    <path d="m10.85 12.15 7.65-7.65a1.5 1.5 0 0 1 2.12 0l1.38 1.38a1.5 1.5 0 0 1 0 2.12l-7.65 7.65"></path>
                    <path d="m15.5 7.5 2 2"></path>
                    <path d="m13.5 9.5 2 2"></path>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>Mi producción · Mateo Pech</h3>
                  <p>Producción y registros de cosechas en apiarios vinculados.</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag-amber">
                      <span class="tag-dot"></span>
                      <span>${store.productor.disponibleKg.toFixed(2)} kg disponibles en apiario</span>
                    </span>
                    <span class="space-row-tag-translucent">Cuenta personal</span>
                  </div>
                </div>
              </div>
              <button type="button" class="space-open-btn" onclick="window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P01');">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>

            <!-- Tarjeta 2: Cooperativa y Centro de Acopio -->
            <div class="space-row-card">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>Organización Demo del Mayab</h3>
                  <p>Centro de acopio en báscula, formación de lotes e inventario general.</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag-amber">
                      <span class="tag-dot"></span>
                      <span>${store.organizacion.bodegaKg.toFixed(2)} kg en bodega para venta</span>
                    </span>
                    <span class="space-row-tag-translucent">${store.organizacion.productoresVinculados} apicultores vinculados</span>
                  </div>
                </div>
              </div>
              <button type="button" class="space-open-btn" onclick="window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O01');">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>

            <!-- Tarjeta 3: Área Comercial y Ventas -->
            <div class="space-row-card">
              <div class="space-row-left">
                <div class="space-row-icon" style="background: rgba(197, 155, 39, 0.12); color: #B47C24;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>Comercialización y Ventas · Mayab</h3>
                  <p>Métricas de exportación, acuerdos con envasadores y cobranza.</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag-amber">
                      <span class="tag-dot"></span>
                      <span>Pedidos y contratos activos</span>
                    </span>
                    <span class="space-row-tag-translucent">Equipo comercial</span>
                  </div>
                </div>
              </div>
              <button type="button" class="space-open-btn" onclick="window.CooperaLote.setRole('comercial'); window.CooperaLote.navigateTo('V01');">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>

            <!-- Botones Inferiores de Acción (Idénticos a Imagen 3 con Modales Reales) -->
            <div class="space-footer-actions">
              <button type="button" class="space-secondary-btn" onclick="window.CooperaLote.openCreateSpaceModal();">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Crear espacio independiente</span>
              </button>

              <button type="button" class="space-secondary-btn" onclick="window.CooperaLote.openCheckInviteModal();">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <span>Revisar invitación</span>
              </button>
            </div>
          </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
