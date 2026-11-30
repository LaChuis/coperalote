import { CooperaLote } from '../core/global.js';
import { getStore } from '../data/estado.js';
import { saveStore } from '../data/estado.js';
import { escapeHtml } from '../core/html.js';
import { validarCredenciales } from '../data/firebaseAuth.js';

/**
 * CooperaLote - Pantallas de Acceso y Selección de Espacio (A01 y A02)
 * Fiel a la especificación oficial en mockups/sistema.md (§2 y §6) y láminas v2:
 * - A01: Acceso y recuperación ("Organiza tu producción, entregas y ventas", Correo, Contraseña, Mostrar, Entrar, Recuperar acceso).
 * - A02: Elegir o iniciar espacio (Estado "Primera vez / Espacio sin vincular" con guía de orientación inicial, y estado "Espacios activos").
 */


let showRecoveryPanel = false;
let modoIngresoPreferido = 'actual';

/**
 * Elige la modalidad de ingreso con la que se dibuja A01.
 * La usa el boton "Crear nueva cuenta desde 0 kg" del perfil, que antes
 * llamaba a una funcion inexistente.
 */
export function switchAuthTab(tab) {
  modoIngresoPreferido = tab === 'registro' ? 'primera_vez' : 'actual';
  CooperaLote.renderCurrentScreen?.();
}

export function toggleRecoveryPanel(force) {
  showRecoveryPanel = typeof force === 'boolean' ? force : !showRecoveryPanel;
  CooperaLote.renderCurrentScreen?.();
}

export function handleRecoverySubmit(form) {
  const email = (new FormData(form).get('emailRecuperacion') || '').trim();
  showRecoveryPanel = false;
  CooperaLote.showToast?.(`Si ${email || 'el correo'} está registrado, recibirás instrucciones para recuperar el acceso.`);
  CooperaLote.renderCurrentScreen?.();
}

export async function handleLoginSubmit(form) {
  const formData = new FormData(form);
  const email = (formData.get('identificador') || '').trim();
  const password = formData.get('password') || '';
  const modoIngreso = formData.get('modoIngreso') || 'actual';

  if (!email) {
    CooperaLote.showToast?.('Ingresa tu correo electrónico para continuar');
    return;
  }

  if (modoIngreso === 'primera_vez') {
    CooperaLote.startFirstTimeFlow?.(email);
    CooperaLote.showToast?.('Primer ingreso iniciado: configura o vincula tu espacio de trabajo');
    CooperaLote.navigateTo?.('A02');
    return;
  }

  const resultado = await validarCredenciales(email, password);
  const store = getStore();
  if (!store.sesion) store.sesion = {};

  if (!resultado.ok) {
    store.sesion.email = email;
    saveStore(store);
    CooperaLote.showToast?.(resultado.mensaje);
    CooperaLote.setVariant?.('error');
    return;
  }

  // El rol real vive en Realtime Database (usuarios/{uid}/rol). Si la cuenta
  // todavia no tiene uno asignado, se trata como productor (el espacio con
  // menos alcance), nunca como si viera todo.
  const rol = resultado.usuario.rol || 'productor';

  store.sesion.activa = true;
  store.sesion.email = resultado.usuario.email;
  store.sesion.nombre = resultado.usuario.nombre;
  store.sesion.rol = rol;
  // Cada rol real tiene su propia tarjeta en A02; ya no se comparten banderas
  // entre organizacion y comercial, porque A02 dejo de anidar esa tarjeta
  // dentro de la de operacion/bascula (eran dos cuentas distintas viendo la
  // misma tarjeta ajena).
  store.sesion.tieneEspacioPropio = rol === 'productor';
  store.sesion.tieneOrganizacionVinculada = rol === 'organizacion';
  store.sesion.tieneEspacioComercial = rol === 'comercial';

  saveStore(store);
  CooperaLote.reiniciarHistorialNavegacion?.();
  CooperaLote.setVariant?.('principal');
  CooperaLote.navigateTo?.('A02');
}

export function selectInitialOrientation(orientacion) {
  const store = getStore();
  if (!store.sesion) store.sesion = {};
  store.sesion.orientacionInicial = orientacion;
  saveStore(store);
  CooperaLote.renderCurrentScreen?.();
}

export function startFirstTimeFromA02() {
  const store = getStore();
  CooperaLote.startFirstTimeFlow?.(store?.sesion?.email || 'productor@ejemplo.mx');
  CooperaLote.showToast?.('Estado de primer ingreso activado (Sin espacios vinculados · 0.00 kg)');
  CooperaLote.renderCurrentScreen?.();
}


export const renderA01 = function (variant) {
  const isError = variant === 'conflicto' || variant === 'error';
  const store = getStore();

  return `
    <div class="login-split-wrapper">
      <!-- Columna Izquierda: Fiel a A01-principal-desktop-r2.png y sistema.md §6 -->
      <div class="login-brand-pane">
        <div class="login-brand-pane-inner">
          <div class="login-brand-tag">
            <svg viewBox="0 0 24 24" class="login-hex-svg" fill="none" stroke="#E5C365" stroke-width="2.2" stroke-linejoin="round">
              <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
              <circle cx="12" cy="12.5" r="3" fill="#E5C365"/>
            </svg>
            <span>CooperaLote</span>
          </div>

          <h2 class="login-brand-title">Organiza tu producción, entregas y ventas.</h2>
          <p class="login-brand-desc">Gestiona tus lotes, coordina entregas y lleva el control de tus ventas en un solo lugar.</p>

          <!-- Símbolo de 3 hexágonos limpio (sin sellos de certificación, conforme a sistema.md §3) -->
          <div style="margin-top: 28px; display: flex; justify-content: flex-start;">
            <svg width="110" height="100" viewBox="0 0 120 110" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="60,6 88,22 88,54 60,70 32,54 32,22" fill="#E5C365" fill-opacity="0.92"/>
              <polygon points="30,52 58,68 58,100 30,116 2,100 2,68" transform="translate(0,-8)" fill="#E5C365" fill-opacity="0.75"/>
              <polygon points="90,52 118,68 118,100 90,116 62,100 62,68" transform="translate(0,-8)" fill="#E5C365" fill-opacity="0.75"/>
            </svg>
          </div>
        </div>

        <div class="login-brand-footer">
          <div class="login-location-pill">
            <span>Producción propia · Recepción en organización · Ventas</span>
          </div>
        </div>
      </div>

      <!-- Columna Derecha: Formulario A01 (Correo, Contraseña, Mostrar, Entrar, Recuperar acceso) -->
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
            <h1 class="login-form-title">Entrar a CooperaLote</h1>
            <p class="login-form-subtitle">Accede a tu espacio de producción propia o a las organizaciones vinculadas a tu cuenta.</p>
          </div>

          ${isError ? `
            <div class="notice-box notice-error" style="margin-bottom: 18px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div>
                <strong>No pudimos iniciar sesión con esos datos</strong>
                <p style="margin-top: 2px; font-size: 12.5px;">Verifica tu correo electrónico y contraseña. Tu correo se conserva para que reintentes.</p>
              </div>
            </div>
          ` : ''}

          ${showRecoveryPanel ? `
            <!-- Panel breve de recuperación de acceso con respuesta neutral (sistema.md §6 A01) -->
            <div style="background: #FAF8F4; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 18px; margin-bottom: 18px;">
              <h3 style="font-size: 16px; font-weight: 800; color: #163C35; margin: 0 0 6px 0;">Recuperar acceso</h3>
              <p style="font-size: 13px; color: #52635D; margin: 0 0 14px 0; line-height: 1.45;">
                Ingresa tu correo electrónico. Si existe una cuenta asociada, enviaremos las instrucciones para restablecer tu contraseña.
              </p>
              <form data-form="submit-recovery">
                <div class="form-group" style="margin-bottom: 12px;">
                  <label class="form-label" for="recEmailInput">Correo electrónico</label>
                  <input type="email" id="recEmailInput" name="emailRecuperacion" class="form-control" placeholder="Ingresa tu correo electrónico" required>
                </div>
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                  <button type="button" class="btn-secondary btn-sm" data-action="toggle-recovery" data-force="false">Volver</button>
                  <button type="submit" class="btn-primary btn-sm">Enviar instrucciones</button>
                </div>
              </form>
            </div>
          ` : `
            <form data-form="submit-login">
              <div class="login-input-field">
                <label class="form-label" for="loginEmailField">
                  <span>Correo electrónico</span>
                </label>
                <input type="email" id="loginEmailField" name="identificador" class="form-control" value="${escapeHtml(store.sesion?.email || 'productor@ejemplo.mx')}" placeholder="Ingresa tu correo electrónico" autocomplete="username" required>
              </div>

              <div class="login-input-field">
                <label class="form-label" for="loginPasswordField">
                  <span>Contraseña</span>
                </label>
                <input type="password" id="loginPasswordField" name="password" class="form-control" placeholder="Ingresa tu contraseña" autocomplete="current-password" required>
                <button type="button" class="password-toggle-btn" data-action="toggle-password" data-field="loginPasswordField" data-label="loginPasswordToggle">
                  <span id="loginPasswordToggle">Mostrar</span>
                </button>
              </div>

              <div class="form-group" style="margin-bottom: 16px;">
                <label class="form-label" for="modoIngresoSelect" style="font-size: 12.5px; color: #52635D;">Modalidad de ingreso para el recorrido</label>
            <select id="modoIngresoSelect" name="modoIngreso" class="form-control" style="min-height: 42px; font-size: 13px;">
              <option value="actual" ${modoIngresoPreferido === 'actual' ? 'selected' : ''}>Continuar con mis espacios actuales</option>
              <option value="primera_vez" ${modoIngresoPreferido === 'primera_vez' ? 'selected' : ''}>Primer ingreso · Iniciar sin espacio vinculado (Desde 0.00 kg)</option>
            </select>
              </div>

              <button type="submit" class="login-submit-btn">
                <span>Entrar</span>
              </button>

              <div style="text-align: center; margin-top: 14px;">
                <a href="#" data-action="toggle-recovery" data-force="true" style="color: #163C35; font-weight: 700; font-size: 13.5px; text-decoration: underline;">
                  Recuperar acceso
                </a>
              </div>
            </form>
          `}
        </div>

        <div class="login-form-footer" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <a href="#" style="color: var(--muted); text-decoration: none; font-weight: 600;" data-action="reset-simulation" data-target="A02">
            Explorar recorrido base (100 kg → 80 kg)
          </a>
          <a href="#" style="color: var(--primary); font-weight: 700; text-decoration: none;" data-action="navigate-to" data-target="C01b">
            Consulta pública QR →
          </a>
        </div>
      </div>
    </div>
  `;
};

export const renderA02 = function (variant) {
  const store = getStore();
  const prod = store.productor || {};
  const org = store.organizacion || {};
  const sesion = store.sesion || {};
  const extras = store.espaciosAdicionales || [];
  const orientacion = sesion.orientacionInicial || 'produccion';

  const sinEspacios =
    variant === 'vacio' ||
    (!sesion.tieneEspacioPropio && !sesion.tieneOrganizacionVinculada && !sesion.tieneEspacioComercial);

  return `
    <div class="space-selector-screen-wrapper">
      <div class="space-selector-master-card">
        <!-- Barra Superior del Panel -->
        <div class="space-master-topbar">
          <div class="space-master-brand">
            <div class="space-master-logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="#B47C24" stroke-width="2.2" stroke-linejoin="round">
                <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                <circle cx="12" cy="12.5" r="3" fill="#B47C24"/>
              </svg>
            </div>
            <div class="space-master-brand-name">CooperaLote</div>
          </div>

          <div class="space-master-top-actions">
            <button type="button" class="btn-guide-trigger" data-action="open-guide" style="height: 32px; padding: 0 10px; font-size: 12px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <span>Guía de tareas</span>
            </button>

            ${!sinEspacios ? `
              <button type="button" class="space-change-account-btn" data-action="start-first-time" title="Probar estado Primera vez (A02 vacío)">
                <span>Probar 1ª vez (Sin espacio)</span>
              </button>
            ` : `
              <button type="button" class="space-change-account-btn" data-action="reset-simulation" title="Restaurar espacios del caso base">
                <span>Cargar caso base (100 kg)</span>
              </button>
            `}

            <button type="button" class="space-change-account-btn" data-action="navigate-to" data-target="A01">
              <span>Salir</span>
            </button>
          </div>
        </div>

        ${sinEspacios ? `
          <!-- ESTADO PRIMERA VEZ / ESPACIO SIN VINCULAR (Fiel a A02-vacío-desktop-r3.png y sistema.md §2 y §6) -->
          <div class="space-master-header">
            <h1 class="space-master-title">Elige tu espacio de trabajo</h1>
            <p class="space-master-subtitle">Elige un espacio de trabajo para continuar en CooperaLote.</p>
          </div>

          <!-- Guía inicial de primer ingreso especificada en mockups/sistema.md §2 y §6 -->
          <div style="background: #F8F6EF; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 18px 20px; margin-bottom: 22px;">
            <div style="font-size: 13px; font-weight: 800; color: #163C35; margin-bottom: 4px;">
              Orientación de primer ingreso · ¿Qué necesitas hacer?
            </div>
            <p style="font-size: 12.5px; color: #52635D; margin: 0 0 12px 0; line-height: 1.45;">
              Selecciona tu tarea principal para conocer cómo comenzar. Esta selección orienta tu recorrido; no concede permisos automáticos sobre una organización ajena.
            </p>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px;">
              <button type="button" data-action="select-orientation" data-orientacion="produccion" style="text-align: left; padding: 12px; border-radius: 8px; cursor: pointer; border: ${orientacion === 'produccion' ? '2px solid #163C35' : '1px solid #D9DED8'}; background: ${orientacion === 'produccion' ? '#E9F2EB' : '#FFFFFF'};">
                <div style="font-weight: 800; font-size: 13.5px; color: #163C35;">1. Registrar producción propia</div>
                <div style="font-size: 12px; color: #52635D; margin-top: 3px;">Crea un espacio propio independiente sin necesidad de inventar una cooperativa.</div>
              </button>

              <button type="button" data-action="select-orientation" data-orientacion="recepcion" style="text-align: left; padding: 12px; border-radius: 8px; cursor: pointer; border: ${orientacion === 'recepcion' ? '2px solid #163C35' : '1px solid #D9DED8'}; background: ${orientacion === 'recepcion' ? '#E9F2EB' : '#FFFFFF'};">
                <div style="font-weight: 800; font-size: 13.5px; color: #163C35;">2. Gestionar recepciones</div>
                <div style="font-size: 12px; color: #52635D; margin-top: 3px;">Participar en una organización requiere aceptar una invitación o vinculación explícita.</div>
              </button>

              <button type="button" data-action="select-orientation" data-orientacion="ventas" style="text-align: left; padding: 12px; border-radius: 8px; cursor: pointer; border: ${orientacion === 'ventas' ? '2px solid #163C35' : '1px solid #D9DED8'}; background: ${orientacion === 'ventas' ? '#E9F2EB' : '#FFFFFF'};">
                <div style="font-weight: 800; font-size: 13.5px; color: #163C35;">3. Gestionar ventas</div>
                <div style="font-size: 12px; color: #52635D; margin-top: 3px;">Puedes vender desde tu espacio propio independiente o con permiso comercial en una organización.</div>
              </button>
            </div>
          </div>

          <!-- Tarjeta Central de A02 Vacío (Fiel a A02-vacío-desktop-r3.png) -->
          <div style="background: #FFFFFF; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 40px 24px; text-align: center;">
            <div style="width: 72px; height: 72px; border-radius: 50%; background: #E9F2EB; color: #163C35; display: flex; align-items: center; justify-content: center; margin: 0 auto 18px;">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>

            <h2 style="font-size: 24px; font-weight: 800; color: #163C35; margin: 0 0 10px 0;">
              Aún no tienes un espacio vinculado.
            </h2>
            <p style="font-size: 15px; color: #52635D; max-width: 520px; margin: 0 auto 26px; line-height: 1.5;">
              Para usar CooperaLote, puedes crear tu propio espacio independiente o revisar una invitación de un espacio existente.
            </p>

            <div style="display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;">
              <button type="button" class="btn-primary" data-action="open-create-space" data-tab="${orientacion === 'recepcion' ? 'organizacion' : orientacion === 'ventas' ? 'comercial' : 'productor'}" style="min-height: 48px; padding: 0 24px; font-size: 15px;">
                + ${orientacion === 'recepcion' ? 'Crear Centro de Acopio' : orientacion === 'ventas' ? 'Activar Área Comercial' : 'Crear espacio de producción'}
              </button>
              <button type="button" class="btn-secondary" data-action="open-check-invite" style="min-height: 48px; padding: 0 24px; font-size: 15px;">
                ✉ Revisar invitación
              </button>
            </div>
          </div>
        ` : `
          <!-- ESTADO PRINCIPAL CON ESPACIOS ACTIVOS (Fiel a A02-principal-desktop-r2.png y sistema.md §6) -->
          <div class="space-master-header">
            <h1 class="space-master-title">Mis espacios de trabajo</h1>
            <p class="space-master-subtitle">Accede a tus espacios en CooperaLote para registrar tu producción, recibir productos y llevar tu inventario.</p>
          </div>

          <div class="space-section-indicator">
            <span class="space-section-dot"></span>
            <span>ESPACIOS ACTIVOS · Selecciona un espacio para continuar</span>
          </div>

          ${sesion.tieneEspacioPropio ? `
            <!-- Tarjeta 1: Mi producción (Espacio propio del productor) -->
            <div class="space-row-card card-space-productor">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22v-9"/>
                    <path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"/>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>Mi producción · ${escapeHtml(prod.nombre)}</h3>
                  <p>Producción y ventas propias (${escapeHtml(prod.procedencia || 'Othón P. Blanco')}).</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag-amber">
                      <span class="tag-dot"></span>
                      <span>Disponible propio: ${prod.disponibleKg.toFixed(2)} kg</span>
                    </span>
                    <span class="space-row-tag-translucent">${prod.modalidad === 'independiente' ? 'Productor independiente' : 'Espacio propio del productor'}</span>
                  </div>
                </div>
              </div>
              <button type="button" class="space-open-btn" data-action="navigate-to" data-role="productor" data-target="P01">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          ` : ''}

          ${sesion.tieneOrganizacionVinculada ? `
            <!-- Tarjeta 2: Operación de Organización (independiente de la tarjeta comercial) -->
            <div class="space-row-card card-space-organizacion">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>${escapeHtml(org.nombre)}</h3>
                  <p>Recepción e inventario (${escapeHtml(org.acopioUbicacion || 'Othón P. Blanco')}).</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag-amber">
                      <span class="tag-dot"></span>
                      <span>Existencia física: ${org.bodegaKg.toFixed(2)} kg</span>
                    </span>
                    <span class="space-row-tag-translucent">Operación de organización</span>
                  </div>
                </div>
              </div>
              <button type="button" class="space-open-btn" data-action="navigate-to" data-role="organizacion" data-target="O01">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          ` : ''}

          ${sesion.tieneEspacioComercial ? `
            <!-- Tarjeta 3: Recorrido Comercial de la Organización (propia, no depende de tener espacio de operacion/bascula) -->
            <div class="space-row-card card-space-comercial">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                </div>
                <div class="space-row-details">
                  <h3>${escapeHtml(org.nombre)} · Comercial</h3>
                  <p>Clientes, pedidos, entregas comerciales y cobros registrados.</p>
                  <div class="space-row-tags">
                    <span class="space-row-tag-amber">
                      <span class="tag-dot"></span>
                      <span>Disponible para venta: ${Math.max(0, org.bodegaKg - (org.comprometidoKg || 0)).toFixed(2)} kg</span>
                    </span>
                    <span class="space-row-tag-translucent">Responsabilidad comercial</span>
                  </div>
                </div>
              </div>
              <button type="button" class="space-open-btn" data-action="navigate-to" data-role="comercial" data-target="V01">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          ` : ''}

          ${extras.map((sp) => `
            <div class="space-row-card">
              <div class="space-row-left">
                <div class="space-row-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22v-9"/><path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"/></svg>
                </div>
                <div class="space-row-details">
                  <h3>${escapeHtml(sp.nombre)}</h3>
                  <p>Producción y ventas propias (${escapeHtml(sp.ubicacion)}).</p>
                </div>
              </div>
              <button type="button" class="space-open-btn" data-action="activate-space" data-id="${escapeHtml(sp.id)}">
                <span>Abrir espacio</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </button>
            </div>
          `).join('')}

          <!-- Botones Inferiores de Acción (Fiel a A02-principal-desktop-r2.png) -->
          <div class="space-footer-actions">
            <button type="button" class="space-secondary-btn" data-action="open-create-space">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Crear espacio independiente</span>
            </button>

            <button type="button" class="space-secondary-btn" data-action="open-check-invite">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <span>Revisar invitación</span>
            </button>
          </div>
        `}
      </div>
    </div>
  `;
};
