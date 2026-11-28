/**
 * CooperaLote - Sistema de Interfaz de Usuario (UI)
 * Modales in-app, notificaciones toast, controles táctiles y cajones interactivos.
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};

  const getStore = () => CooperaLote.getStore();
  const saveStore = (s) => CooperaLote.saveStore(s);
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const navigateTo = (s, v) => CooperaLote.navigateTo(s, v);
  const setRole = (r) => CooperaLote.setRole(r);
  const renderCurrentScreen = () => CooperaLote.renderCurrentScreen();
  const getRoleNav = () => CooperaLote.ROLE_NAV || {};
  const getAppState = () => CooperaLote.appState || { currentScreen: 'A01', currentVariant: 'principal' };
  const getMockupFiles = () => CooperaLote.MOCKUP_FILES || {};

  function showToast(message) {
    const toast = document.getElementById('appToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 3800);
  }


  function openModal({ title, subtitle, contentHtml, primaryBtnText, onPrimary, secondaryBtnText = 'Cancelar' }) {
    const backdrop = document.getElementById('appModalBackdrop');
    const dialog = document.getElementById('appModalDialog');
    const modalTitle = document.getElementById('modalTitle');
    const modalSubtitle = document.getElementById('modalSubtitle');
    const modalBody = document.getElementById('modalBody');
    const modalFooter = document.getElementById('modalFooter');

    if (modalTitle) modalTitle.textContent = title;
    if (modalSubtitle) modalSubtitle.textContent = subtitle || '';
    if (modalBody) modalBody.innerHTML = contentHtml;
    if (modalFooter) {
      modalFooter.innerHTML = `
        <button type="button" class="btn-secondary" onclick="window.CooperaLote.closeModal();">${escapeHtml(secondaryBtnText)}</button>
        ${primaryBtnText ? `<button type="button" class="btn-primary" id="modalPrimaryBtn">${escapeHtml(primaryBtnText)}</button>` : ''}
      `;
      if (primaryBtnText && onPrimary) {
        document.getElementById('modalPrimaryBtn')?.addEventListener('click', () => {
          onPrimary();
        });
      }
    }
    backdrop?.classList.add('is-open');
    dialog?.classList.add('is-open');
  }

  function closeModal() {
    document.getElementById('appModalBackdrop')?.classList.remove('is-open');
    document.getElementById('appModalDialog')?.classList.remove('is-open');
  }

  function openCreateSpaceModal() {
    openModal({
      title: 'Crear espacio independiente',
      subtitle: 'Configura un espacio personal o para tu grupo de trabajo apícola.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="newSpaceName">Nombre del nuevo apiario o espacio <span class="req">*</span></label>
            <input type="text" id="newSpaceName" class="form-control" placeholder="Ej. Apiario San Antonio" value="Apiario Dzidzilché Oriente">
          </div>
          <div class="form-group">
            <label class="form-label" for="newSpaceLocation">Municipio y Estado <span class="req">*</span></label>
            <input type="text" id="newSpaceLocation" class="form-control" placeholder="Ej. Municipio o Región" value="Región Apícola Centro">
          </div>
          <div class="form-hint" style="color: #64748B;">
            Este espacio te permitirá registrar cosechas, medir humedad y generar remisiones trazables.
          </div>
        </div>
      `,
      primaryBtnText: 'Crear y abrir espacio',
      onPrimary: () => {
        const name = document.getElementById('newSpaceName')?.value.trim();
        closeModal();
        showToast(`Espacio "${name || 'Nuevo Apiario'}" creado con éxito`);
        setRole('productor');
        navigateTo('P01');
      }
    });
  }

  function openCheckInviteModal() {
    openModal({
      title: 'Revisar invitación a organización',
      subtitle: 'Ingresa la clave de vinculación que te entregó tu centro de acopio o cooperativa.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="inviteCode">Clave de invitación <span class="req">*</span></label>
            <input type="text" id="inviteCode" class="form-control" value="INV-MAYAB-2026" style="text-transform: uppercase; font-weight: 800; letter-spacing: 1px;">
          </div>
          <div class="notice-box notice-info" style="margin: 0; padding: 12px;">
            <p style="font-size: 13px; margin: 0; color: #163C35;">
              Invitación activa: <strong>Organización Demo del Mayab</strong>. Permite enviar entregas a báscula de acopio y consultar liquidaciones.
            </p>
          </div>
        </div>
      `,
      primaryBtnText: 'Vincularme a la organización',
      onPrimary: () => {
        closeModal();
        showToast('¡Vinculación confirmada con Organización Demo del Mayab!');
        setRole('organizacion');
        navigateTo('O01');
      }
    });
  }

  function openProfileModal() {
    openModal({
      title: 'Mi cuenta de usuario',
      subtitle: 'Sesión activa y credenciales de trazabilidad apícola.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 14px; padding: 14px; background: #F8FAFC; border-radius: 12px;">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: #0F3D30; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800;">
              MP
            </div>
            <div>
              <div style="font-size: 16px; font-weight: 850; color: #0F3D30;">Mateo Pech Chan</div>
              <div style="font-size: 13px; color: #64748B;">mateo.pech@cooperalote.mx</div>
              <div style="font-size: 12px; color: #065F46; font-weight: 700; margin-top: 3px;">Padrón de Apicultores: PROD-CAM-0042</div>
            </div>
          </div>
          <div style="font-size: 13px; color: #475569; line-height: 1.5;">
            Espacios vinculados:
            <ul style="margin: 6px 0 0 18px; padding: 0;">
              <li><strong>Mi producción</strong> (Titular personal)</li>
              <li><strong>Organización Demo del Mayab</strong> (Miembro cooperativa / Operador)</li>
            </ul>
          </div>
        </div>
      `,
      primaryBtnText: 'Entendido',
      onPrimary: () => closeModal(),
      secondaryBtnText: 'Cerrar'
    });
  }

  // ==========================================
  // BEELIN: MASCOTA Y ASISTENTE 2D ESTILO ANIME
  // ==========================================

  function renderBeelinSvg(pose = 'waving', size = 64) {
    const isTeaching = pose === 'teaching';
    const isHappy = pose === 'happy';

    return `
      <svg viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg" class="beelin-svg ${isHappy ? 'is-happy' : ''}">
        <defs>
          <linearGradient id="beeBodyGrad_${size}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFD54F"/>
            <stop offset="100%" stop-color="#FFA000"/>
          </linearGradient>
          <linearGradient id="beeWingGrad_${size}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.45"/>
          </linearGradient>
          <radialGradient id="beeCheekGrad_${size}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FF8A80" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#FF8A80" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Alas traseras animadas con aleteo suave -->
        <g class="beelin-wings">
          <path class="wing-left" d="M48 42 C30 18 12 28 20 48 C24 58 38 56 46 48 Z" fill="url(#beeWingGrad_${size})" stroke="#93C5FD" stroke-width="1.6" stroke-linecap="round"/>
          <path class="wing-right" d="M72 42 C90 18 108 28 100 48 C96 58 82 56 74 48 Z" fill="url(#beeWingGrad_${size})" stroke="#93C5FD" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M26 40 Q38 42 46 48" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.8" stroke-linecap="round" fill="none"/>
          <path d="M94 40 Q82 42 74 48" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.8" stroke-linecap="round" fill="none"/>
        </g>

        <!-- Cuerpo esponjoso de abeja -->
        <g class="beelin-body">
          <ellipse cx="60" cy="72" rx="26" ry="28" fill="url(#beeBodyGrad_${size})"/>
          <!-- Rayas características en Jade Selva oscuro -->
          <path d="M37 66 Q60 74 83 66 C84 72 82 78 80 82 Q60 88 40 82 C38 78 36 72 37 66 Z" fill="#0F3D30"/>
          <path d="M43 86 Q60 92 77 86 C74 92 68 97 60 98 C52 97 46 92 43 86 Z" fill="#0F3D30"/>
          <!-- Aguijoncito tierno y redondeado -->
          <path d="M58 98 Q60 103 62 98 Z" fill="#0F3D30"/>
        </g>

        <!-- Cabeza y rostro anime estilo chibi -->
        <g class="beelin-head">
          <circle cx="60" cy="46" r="24" fill="url(#beeBodyGrad_${size})"/>

          <!-- Antenitas curvas con bolitas doradas -->
          <path d="M52 24 Q44 14 42 16" stroke="#0F3D30" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <circle cx="41" cy="17" r="3.6" fill="#FFA000" stroke="#0F3D30" stroke-width="1.2"/>
          
          <path d="M68 24 Q76 14 78 16" stroke="#0F3D30" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <circle cx="79" cy="17" r="3.6" fill="#FFA000" stroke="#0F3D30" stroke-width="1.2"/>

          <!-- Florcita de adorno en la antenita (estilo anime cute) -->
          <g transform="translate(74, 20) scale(0.7)">
            <circle cx="0" cy="-4" r="3.2" fill="#FFFFFF"/>
            <circle cx="4" cy="0" r="3.2" fill="#FFFFFF"/>
            <circle cx="0" cy="4" r="3.2" fill="#FFFFFF"/>
            <circle cx="-4" cy="0" r="3.2" fill="#FFFFFF"/>
            <circle cx="0" cy="0" r="2.8" fill="#FFA000"/>
          </g>

          <!-- Ojos Grandes Estilo Anime -->
          ${isHappy ? `
            <path d="M46 45 Q51 39 56 45" stroke="#0F3D30" stroke-width="2.6" stroke-linecap="round" fill="none"/>
            <path d="M64 45 Q69 39 74 45" stroke="#0F3D30" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          ` : `
            <ellipse cx="51" cy="44" rx="4.8" ry="6.6" fill="#1A2E26"/>
            <circle cx="49.5" cy="41.5" r="2.2" fill="#FFFFFF"/>
            <circle cx="52.5" cy="47" r="1.1" fill="#FFFFFF"/>
            <path d="M46 39 Q51 36.8 56 39" stroke="#0F3D30" stroke-width="2" stroke-linecap="round" fill="none"/>

            <ellipse cx="69" cy="44" rx="4.8" ry="6.6" fill="#1A2E26"/>
            <circle cx="67.5" cy="41.5" r="2.2" fill="#FFFFFF"/>
            <circle cx="70.5" cy="47" r="1.1" fill="#FFFFFF"/>
            <path d="M64 39 Q69 36.8 74 39" stroke="#0F3D30" stroke-width="2" stroke-linecap="round" fill="none"/>
          `}

          <!-- Mejillas sonrojadas anime (Blush suave) -->
          <ellipse cx="44" cy="51" rx="5" ry="3.2" fill="url(#beeCheekGrad_${size})"/>
          <ellipse cx="76" cy="51" rx="5" ry="3.2" fill="url(#beeCheekGrad_${size})"/>

          <!-- Sonrisa Feliz y Lengüita -->
          <path d="M55 51 Q60 56.5 65 51" stroke="#0F3D30" stroke-width="2" stroke-linecap="round" fill="none"/>
          <path d="M57.5 52.5 Q60 56 62.5 52.5" fill="#FF5252"/>
        </g>

        <!-- Manitas tiernas y accesorios según pose -->
        <g class="beelin-hands">
          <circle cx="36" cy="68" r="4.6" fill="#FFA000" stroke="#0F3D30" stroke-width="1.3"/>
          
          ${isTeaching ? `
            <g class="beelin-teaching-arm">
              <line x1="82" y1="62" x2="98" y2="44" stroke="#8D5B00" stroke-width="2.6" stroke-linecap="round"/>
              <ellipse cx="98" cy="44" rx="4" ry="5" fill="#FFA000" stroke="#0F3D30" stroke-width="1.2"/>
              <circle cx="82" cy="62" r="4.6" fill="#FFA000" stroke="#0F3D30" stroke-width="1.3"/>
            </g>
          ` : `
            <g class="beelin-waving-hand">
              <circle cx="84" cy="60" r="4.6" fill="#FFA000" stroke="#0F3D30" stroke-width="1.3"/>
              <path d="M88 53 L91 49 M93 57 L97 56" stroke="#FFA000" stroke-width="1.8" stroke-linecap="round"/>
            </g>
          `}
        </g>
      </svg>
    `;
  }

  function openApicolaGuideModal(activeTab = 'productor') {
    const icons = CooperaLote.ICONS || {};
    const renderGuideContent = (tab) => {
      const beelinHeaderHtml = `
        <div class="beelin-guide-header">
          <div class="beelin-modal-avatar">
            ${renderBeelinSvg('teaching', 76)}
          </div>
          <div class="beelin-speech-cloud">
            <div class="beelin-cloud-name">BeeLin · Tu Asistente Apícola 2D</div>
            <p class="beelin-cloud-text">
              "¡Hola! Te voy a explicar paso a paso cómo funciona CooperaLote para que tu miel esté protegida y bien cobrada. Toca una pestaña para ver qué se hace en cada etapa:"
            </p>
          </div>
        </div>
      `;

      if (tab === 'acopio') {
        return `
          <div class="guide-modal-wrapper">
            ${beelinHeaderHtml}

            <div class="guide-tabs-bar">
              <button type="button" class="guide-tab-btn" onclick="window.CooperaLote.switchGuideTab('productor');">
                ${icons.leaf || '🌿'} 1. Para el Apicultor (Cosecha y Entrega)
              </button>
              <button type="button" class="guide-tab-btn active" onclick="window.CooperaLote.switchGuideTab('acopio');">
                ${icons.scale || '⚖️'} 2. Para Báscula y Centro de Acopio
              </button>
              <button type="button" class="guide-tab-btn" onclick="window.CooperaLote.switchGuideTab('ventas');">
                ${icons.tag || '🏷️'} 3. Trazabilidad QR y Exportación
              </button>
            </div>

            <div class="guide-timeline-grid">
              <div class="guide-step-card">
                <div>
                  <div class="guide-step-card-header">
                    <div class="guide-step-circle">1</div>
                    <h4 class="guide-step-title">Pesaje en Plataforma Torrey</h4>
                  </div>
                  <p class="guide-step-desc">
                    El apicultor llega con sus tambores o cubetas. Colocas el producto en la báscula de rampa. Se descuenta la tara del envase y se obtiene el <strong>peso neto real</strong> al instante.
                  </p>
                  <div class="guide-step-tips">
                    💡 <strong>Transparencia:</strong> Si existe diferencia con la remisión, se calcula en vivo y se genera una nota de aclaración compartida con el apicultor.
                  </div>
                </div>
                <button type="button" class="guided-card-btn guided-btn-primary" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O03');">
                  Ver Báscula en Vivo →
                </button>
              </div>

              <div class="guide-step-card">
                <div>
                  <div class="guide-step-card-header">
                    <div class="guide-step-circle">2</div>
                    <h4 class="guide-step-title">Prueba de Humedad en Campo</h4>
                  </div>
                  <p class="guide-step-desc">
                    Con el refractómetro óptico se analiza una gota de miel. Para cumplir la norma de exportación debe tener <strong>≤ 19.5% de humedad</strong> para evitar que fermente.
                  </p>
                  <div class="guide-step-tips">
                    🍯 Miel con 17.5% a 18.5% recibe clasificación de <strong>Grado Exportación Peninsular</strong>.
                  </div>
                </div>
                <button type="button" class="guided-card-btn guided-btn-amber" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O03');">
                  Revisar Refractómetro →
                </button>
              </div>

              <div class="guide-step-card">
                <div>
                  <div class="guide-step-card-header">
                    <div class="guide-step-circle">3</div>
                    <h4 class="guide-step-title">Consolidación en Lote Certificado</h4>
                  </div>
                  <p class="guide-step-desc">
                    Las entregas aceptadas se integran en lotes homogéneos por floración (ej. Tajonal, Dzidzilché) identificados con clave única (ej. <code>LOT-2026-MAYAB-01</code>).
                  </p>
                  <div class="guide-step-tips">
                    📜 El padrón registra qué proporción aportó cada apicultor para garantizar su liquidación justa.
                  </div>
                </div>
                <button type="button" class="guided-card-btn guided-btn-secondary" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('organizacion'); window.CooperaLote.navigateTo('O04');">
                  Ver Lotes de Acopio →
                </button>
              </div>
            </div>
          </div>
        `;
      } else if (tab === 'ventas') {
        return `
          <div class="guide-modal-wrapper">
            ${beelinHeaderHtml}

            <div class="guide-tabs-bar">
              <button type="button" class="guide-tab-btn" onclick="window.CooperaLote.switchGuideTab('productor');">
                ${icons.leaf || '🌿'} 1. Para el Apicultor (Cosecha y Entrega)
              </button>
              <button type="button" class="guide-tab-btn" onclick="window.CooperaLote.switchGuideTab('acopio');">
                ${icons.scale || '⚖️'} 2. Para Báscula y Centro de Acopio
              </button>
              <button type="button" class="guide-tab-btn active" onclick="window.CooperaLote.switchGuideTab('ventas');">
                ${icons.tag || '🏷️'} 3. Trazabilidad QR y Exportación
              </button>
            </div>

            <div class="guide-timeline-grid">
              <div class="guide-step-card">
                <div>
                  <div class="guide-step-card-header">
                    <div class="guide-step-circle">1</div>
                    <h4 class="guide-step-title">Contrato de Comercialización</h4>
                  </div>
                  <p class="guide-step-desc">
                    La cooperativa formaliza contratos con envasadores y compradores mayoristas en Europa, Norteamérica y México, acordando precio base en dólares o pesos.
                  </p>
                  <div class="guide-step-tips">
                    🚢 La miel peninsular con certificación botánica alcanza sobreprecio premium por su pureza natural.
                  </div>
                </div>
                <button type="button" class="guided-card-btn guided-btn-primary" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('comercial'); window.CooperaLote.navigateTo('V01');">
                  Ver Contratos Comerciales →
                </button>
              </div>

              <div class="guide-step-card">
                <div>
                  <div class="guide-step-card-header">
                    <div class="guide-step-circle">2</div>
                    <h4 class="guide-step-title">Código QR en la Etiqueta Final</h4>
                  </div>
                  <p class="guide-step-desc">
                    Cada frasco o contenedor exportado cuenta con un código QR que cualquier consumidor puede escanear con la cámara de su teléfono para ver la historia completa.
                  </p>
                  <div class="guide-step-tips">
                    🔍 Muestra el apiario de origen, fecha de extracción, análisis de laboratorio y el rostro de los apicultores socios.
                  </div>
                </div>
                <button type="button" class="guided-card-btn guided-btn-amber" onclick="window.CooperaLote.closeModal(); window.CooperaLote.navigateTo('C01b');">
                  Ver Frasco con QR →
                </button>
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="guide-modal-wrapper">
          ${beelinHeaderHtml}

          <div class="guide-tabs-bar">
            <button type="button" class="guide-tab-btn active" onclick="window.CooperaLote.switchGuideTab('productor');">
              ${icons.leaf || '🌿'} 1. Para el Apicultor (Cosecha y Entrega)
            </button>
            <button type="button" class="guide-tab-btn" onclick="window.CooperaLote.switchGuideTab('acopio');">
              ${icons.scale || '⚖️'} 2. Para Báscula y Centro de Acopio
            </button>
            <button type="button" class="guide-tab-btn" onclick="window.CooperaLote.switchGuideTab('ventas');">
              ${icons.tag || '🏷️'} 3. Trazabilidad QR y Exportación
            </button>
          </div>

          <div class="guide-offline-banner">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
            <div style="font-size: 13.5px; line-height: 1.45;">
              <strong>¿Estás en el monte sin señal de celular?</strong>
              <div style="color: #047857; margin-top: 2px;">No te preocupes. Puedes anotar tus cosechas y preparar tus notas de entrega. Todo se guarda seguro en tu teléfono y se envía automáticamente en cuanto vuelvas a tener red o wifi.</div>
            </div>
          </div>

          <div class="guide-timeline-grid">
            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">1</div>
                  <h4 class="guide-step-title">Anota tu Cosecha en el Apiario</h4>
                </div>
                <p class="guide-step-desc">
                  Al terminar de centrifugar tus bastidores, anotas cuántos kilos sacaste. Si tienes guantes puestos, usa los botones grandes <strong>+25 kg</strong> o <strong>+50 kg</strong>.
                </p>
                <div class="guide-step-tips">
                  🍯 <strong>Resultado:</strong> Tus kilos se suman a tu balance personal y quedan registrados en tu celular.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-primary" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P02');">
                Anotar Cosecha Ahora →
              </button>
            </div>

            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">2</div>
                  <h4 class="guide-step-title">Prepara tu Entrega con Folio</h4>
                </div>
                <p class="guide-step-desc">
                  Cuando vayas a subir los tambos a la camioneta, genera tu <strong>Nota de Entrega foliada</strong>. El chofer lleva el folio y el centro de acopio ya sabe que vas en camino.
                </p>
                <div class="guide-step-tips">
                  🚚 <strong>Seguridad:</strong> El folio (ej. <code>ENT-2026-016</code>) evita que se confunda tu miel con la de otros compañeros.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-amber" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P03');">
                Preparar Entrega →
              </button>
            </div>

            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">3</div>
                  <h4 class="guide-step-title">Recibe tu Ticket de Báscula</h4>
                </div>
                <p class="guide-step-desc">
                  En el centro de acopio pesan tus tambos frente a ti y miden la humedad. Recibes tu comprobante sellado y tus kilos quedan listos para liquidación.
                </p>
                <div class="guide-step-tips">
                  ⚖️ <strong>Cuentas claras:</strong> Nunca se pierden kilos; si hay merma, queda asentada en acuerdo mutuo.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-secondary" onclick="window.CooperaLote.closeModal(); window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P04');">
                Ver Mis Comprobantes →
              </button>
            </div>
          </div>
        </div>
      `;
    };

    openModal({
      title: '🧭 Guía Paso a Paso para el Apicultor',
      subtitle: 'Conoce en 3 pasos sencillos cómo mover tu miel desde la colmena hasta tu comprobante oficial.',
      contentHtml: renderGuideContent(activeTab),
      primaryBtnText: '¡Entendido, volver a la aplicación!',
      onPrimary: () => closeModal(),
      secondaryBtnText: 'Cerrar'
    });

    CooperaLote.switchGuideTab = function(newTab) {
      const modalBody = document.getElementById('modalBody');
      if (modalBody) {
        modalBody.innerHTML = renderGuideContent(newTab);
      }
    };
  }

  // Base de Conocimiento de Pasos Contextuales de BeeLin
  const BEELIN_CONTEXT_HELP = {
    'A01': {
      bubble: '¡Hola! Soy BeeLin 🐝 Entra con tu correo o toca un perfil demo abajo para probar.',
      title: 'Acceso a CooperaLote',
      steps: [
        'Escribe tu correo registrado o tu teléfono para entrar a tu cuenta.',
        '¿Quieres probar rápido? Toca uno de los 3 perfiles demo abajo: 1. Productor, 2. Acopio Org, o 3. Ventas.',
        'Si olvidaste tu contraseña, toca "¿Olvidaste tu contraseña?" para enviarte ayuda.'
      ],
      actionLabel: 'Entrar como Productor',
      actionScreen: 'P01',
      actionRole: 'productor'
    },
    'A02': {
      bubble: '¡Elige tu espacio! Toca "Mi producción" si vas a registrar miel de tus colmenas.',
      title: 'Tus Espacios de Trabajo',
      steps: [
        'Cada tarjeta verde es un lugar de trabajo diferente.',
        'Si eres apicultor individual, toca "Abrir espacio" en "Mi producción · Mateo Pech".',
        'Si operas en el centro de acopio o báscula, entra a "Organización Demo del Mayab".'
      ],
      actionLabel: 'Abrir Mi Producción',
      actionScreen: 'P01',
      actionRole: 'productor'
    },
    'P01': {
      bubble: '¡Aquí está tu miel! Mira tu número grande: esos son tus kilos listos.',
      title: 'Tu Resumen de Miel en Apiario',
      steps: [
        'Mira el número grande del centro: son los kilos de miel que tienes listos en tus tambos.',
        'Paso 1: Si cosechaste hoy, toca el botón verde "+ Anotar mi cosecha".',
        'Paso 2: Si ya vas a llevar miel a la cooperativa, toca "Preparar mi entrega".'
      ],
      actionLabel: 'Anotar mi cosecha',
      actionScreen: 'P02'
    },
    'P02': {
      bubble: '¿Tienes guantes puestos? Usa los botones grandes +25kg o +50kg para no batallar.',
      title: 'Cómo anotar tu cosecha',
      steps: [
        'Paso 1: Toca los botones de +25 kg o +50 kg para sumar tus kilos sin teclear.',
        'Paso 2: Confirma la fecha y la floración (Tajonal o Dzidzilché).',
        'Paso 3: Toca "Sellar ticket". Aunque no haya señal en el monte, tus kilos quedan guardados en tu celular.'
      ],
      actionLabel: 'Volver a mi resumen',
      actionScreen: 'P01'
    },
    'P03': {
      bubble: 'Genera tu nota con folio antes de subir los tambos a la camioneta.',
      title: 'Preparar tu viaje a la báscula',
      steps: [
        'Paso 1: Elige cuántos kilos vas a llevar hoy al centro de acopio.',
        'Paso 2: Anota quién maneja la camioneta para que lleve su comprobante.',
        'Paso 3: Toca "Generar Nota". En la báscula te recibirán con ese folio y nadie confunde tu miel.'
      ],
      actionLabel: 'Ver Báscula de Acopio',
      actionScreen: 'O03',
      actionRole: 'organizacion'
    },
    'P04': {
      bubble: 'Aquí guardas todos tus recibos de báscula sellados por la cooperativa.',
      title: 'Tus comprobantes oficiales',
      steps: [
        'Cada fila es una entrega que te pesaron en la cooperativa.',
        'Puedes ver la fecha, los kilos netos y el resultado del refractómetro.',
        'Toca "Ver comprobante" en cualquier renglón para ver tu ticket sellado.'
      ],
      actionLabel: 'Ir a mi resumen',
      actionScreen: 'P01'
    },
    'O01': {
      bubble: 'Este es el centro de acopio. Aquí controlamos los kilos que entran y salen de la bodega.',
      title: 'Panel del Centro de Acopio',
      steps: [
        'Aquí ves cuántos kilos totales de miel hay guardados en bodega.',
        'Toca "Recibir en báscula" para pesar a los apicultores que van llegando.',
        'Toca "Formar lote" para agrupar varias entregas de la misma floración.'
      ],
      actionLabel: 'Ir a Báscula en Rampa',
      actionScreen: 'O03'
    },
    'O03': {
      bubble: 'En la báscula pesamos el tambo y medimos que la humedad sea menor a 19.5%.',
      title: 'Báscula y Refractómetro en Acopio',
      steps: [
        'Paso 1: Coloca el tambo en la báscula, descuenta la tara y obtén el peso neto.',
        'Paso 2: Con el refractómetro revisa que la humedad sea menor a 19.5% para exportación.',
        'Paso 3: Toca "Certificar pesaje" para emitir el ticket oficial y acreditar los kilos.'
      ],
      actionLabel: 'Ver Lotes de Venta',
      actionScreen: 'O04'
    },
    'O04': {
      bubble: 'Aquí agrupamos la miel de varios apicultores para armar lotes de exportación.',
      title: 'Formación de Lotes Certificados',
      steps: [
        'Juntamos entregas de la misma floración en un lote certificado.',
        'Cada apicultor conserva su porcentaje exacto de participación.',
        'Al vender el lote, la liquidación se calcula automáticamente y con transparencia.'
      ],
      actionLabel: 'Ver Panel de Ventas',
      actionScreen: 'V01',
      actionRole: 'comercial'
    },
    'O02': {
      bubble: 'Este es el padrón de socios apicultores con sus aportaciones y apiarios.',
      title: 'Directorio de Productores Apícolas',
      steps: [
        'Consulta la lista de apicultores activos en la cooperativa.',
        'Revisa los kilos históricos aportados por cada socio.',
        'Toca "Ver ficha" para ver la constancia de padrón de cualquier apicultor.'
      ],
      actionLabel: 'Ir a Báscula',
      actionScreen: 'O03'
    },
    'V01': {
      bubble: 'Aquí se gestionan los pedidos y contratos con compradores de Europa y México.',
      title: 'Comercialización y Ventas',
      steps: [
        'Revisa los acuerdos comerciales por toneladas de miel pura.',
        'Consulta el precio pactado por kilo y los embarques programados.',
        'Toca "Trazabilidad" para ver el código QR que va en cada frasco.'
      ],
      actionLabel: 'Ver Frasco con QR',
      actionScreen: 'C01b'
    },
    'V02': {
      bubble: 'Aquí está la cartera de empresas envasadoras y clientes comerciales.',
      title: 'Directorio de Compradores',
      steps: [
        'Revisa los envasadores nacionales e internacionales registrados.',
        'Consulta los pedidos activos y el contacto de compras.',
        'Toca "+ Registrar nuevo comprador" para dar de alta un cliente nuevo.'
      ],
      actionLabel: 'Ver Contratos',
      actionScreen: 'V03'
    },
    'V03': {
      bubble: 'Formaliza pedidos de compra con precio por kilo y fecha de embarque pactada.',
      title: 'Contratos de Compraventa',
      steps: [
        'Revisa los acuerdos comerciales vigentes con clientes mayoristas.',
        'Comprueba el volumen comprometido y el estatus de anticipos.',
        'Asegura que los lotes asignados cumplan con las especificaciones del cliente.'
      ],
      actionLabel: 'Ver Lotes Disponibles',
      actionScreen: 'V05'
    },
    'V04': {
      bubble: 'Supervisa las rutas de embarque marítimo y terrestre hacia destino.',
      title: 'Rutas de Exportación y Despacho',
      steps: [
        'Rastrea los contenedores en tránsito hacia puertos y aduanas.',
        'Verifica que los precintos de seguridad coincidan con los certificados.',
        'Cada lote mantiene su cadena de custodia inalterable.'
      ],
      actionLabel: 'Ver Panel Comercial',
      actionScreen: 'V01'
    },
    'V05': {
      bubble: 'Catálogo de miel en bodega lista para asignar a nuevos compradores.',
      title: 'Inventario de Lotes Disponibles',
      steps: [
        'Revisa los tambos listos clasificados por floración y humedad.',
        'Verifica el dictamen de pureza emitido por laboratorio.',
        'Asigna volumen a los contratos de venta pendientes.'
      ],
      actionLabel: 'Crear Contrato',
      actionScreen: 'V03'
    },
    'C01': {
      bubble: 'Esta es la página pública donde el cliente escanea el QR de su frasco.',
      title: 'Portal Público de Trazabilidad',
      steps: [
        'Cualquier persona que compre un frasco puede escanear su código.',
        'Muestra el origen de la miel, el apiario y las flores silvestres.',
        'Transmite confianza total y orgullo por el trabajo de los apicultores.'
      ],
      actionLabel: 'Ver Frasco Interactivo',
      actionScreen: 'C01b'
    },
    'C01b': {
      bubble: '¡Mira el frasco final! Cualquier cliente en el mundo puede ver tu nombre con el QR.',
      title: 'Trazabilidad Pública para el Consumidor',
      steps: [
        'Este es el frasco que ve el comprador en la tienda o supermercado.',
        'Al escanear el código QR con su celular, ve tu apiario y las flores (Tajonal, Dzidzilché).',
        'También ve el dictamen de laboratorio que garantiza que es 100% miel pura de monte.'
      ],
      actionLabel: 'Volver a Mi Producción',
      actionScreen: 'P01',
      actionRole: 'productor'
    },
    'G01': {
      bubble: 'Configuración general de la cooperativa, normas sanitarias y parámetros.',
      title: 'Gestión y Configuración del Espacio',
      steps: [
        'Revisa los datos fiscales y registro oficial de la organización.',
        'Configura los límites máximos permitidos de humedad en báscula (ej. 19.5%).',
        'Administra las políticas de liquidación y retenciones de la cooperativa.'
      ],
      actionLabel: 'Ver Equipo y Roles',
      actionScreen: 'G02'
    },
    'G02': {
      bubble: 'Aquí se gestionan los integrantes de la cooperativa y sus permisos de acceso.',
      title: 'Directorio de Personal y Permisos',
      steps: [
        'Revisa qué personas operan la báscula, bodega o facturación.',
        'Toca "+ Invitar integrante" para dar de alta un nuevo miembro de equipo.',
        'Define qué funciones operativas puede realizar cada persona.'
      ],
      actionLabel: 'Volver a Organización',
      actionScreen: 'O01',
      actionRole: 'organizacion'
    }
  };

  function openBeelinHelp(screenCode) {
    const currentScreen = screenCode || (CooperaLote.appState?.currentScreen || 'P01');
    const helpData = BEELIN_CONTEXT_HELP[currentScreen] || BEELIN_CONTEXT_HELP['P01'];

    openModal({
      title: `BeeLin te ayuda: ${helpData.title}`,
      subtitle: 'Tu asistente animada te explica qué hacer en este paso.',
      contentHtml: `
        <div style="display: flex; gap: 20px; align-items: flex-start; flex-wrap: wrap;">
          <div style="text-align: center; flex-shrink: 0; margin: 0 auto;">
            ${renderBeelinSvg('teaching', 105)}
            <div style="font-size: 14px; font-weight: 800; color: #0F3D30; margin-top: 6px;">BeeLin</div>
            <div style="font-size: 11.5px; color: #E08700; font-weight: 700;">Asistente Apícola</div>
          </div>
          <div style="flex: 1; min-width: 260px;">
            <div class="beelin-speech-cloud" style="margin-bottom: 16px;">
              <p style="margin: 0; font-size: 14px; line-height: 1.5; color: #0F3D30; font-weight: 600;">
                "${escapeHtml(helpData.bubble)}"
              </p>
            </div>

            <div style="font-size: 13.5px; font-weight: 800; color: #0F3D30; margin-bottom: 8px;">
              Pasos para esta pantalla:
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${helpData.steps.map((st, i) => `
                <div style="display: flex; align-items: flex-start; gap: 10px; background: #FAF8F4; border: 1px solid #E2DCCF; border-radius: 8px; padding: 10px 12px;">
                  <span style="width: 24px; height: 24px; border-radius: 50%; background: #0F3D30; color: #E5C365; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">${i+1}</span>
                  <span style="font-size: 13px; color: #334155; line-height: 1.45;">${escapeHtml(st)}</span>
                </div>
              `).join('')}
            </div>

            <div style="display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap;">
              ${helpData.actionLabel ? `
                <button type="button" class="btn-primary btn-sm" onclick="window.CooperaLote.closeModal(); ${helpData.actionRole ? `window.CooperaLote.setRole('${helpData.actionRole}');` : ''} window.CooperaLote.navigateTo('${helpData.actionScreen}');" style="font-size: 13px;">
                  ${escapeHtml(helpData.actionLabel)} →
                </button>
              ` : ''}
              <button type="button" class="btn-secondary btn-sm" onclick="window.CooperaLote.closeModal(); window.CooperaLote.openApicolaGuideModal();" style="font-size: 13px;">
                Ver guía completa de 3 pasos
              </button>
            </div>
          </div>
        </div>
      `,
      primaryBtnText: '¡Gracias BeeLin, ya entendí!',
      onPrimary: () => closeModal(),
      secondaryBtnText: 'Cerrar'
    });
  }

  function toggleBeelinAssistant() {
    openBeelinHelp();
  }

  function updateBeelinContext(screenCode) {
    const bubbleText = document.getElementById('beelinBubbleText');
    const bubble = document.getElementById('beelinSpeechBubble');
    const container = document.getElementById('beelinAvatarContainer');
    const helpData = BEELIN_CONTEXT_HELP[screenCode] || BEELIN_CONTEXT_HELP['P01'];

    if (bubbleText && helpData) {
      bubbleText.textContent = helpData.bubble;
    }
    if (bubble) {
      bubble.style.display = 'block';
    }
    if (container && !container.innerHTML.trim()) {
      container.innerHTML = renderBeelinSvg('waving', 60);
    }
  }

  function openAjusteModal() {
    openModal({
      title: 'Registrar ajuste de inventario',
      subtitle: 'Ajuste auditado por merma, muestreo o calibración en tanques.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="ajusteTipo">Tipo de ajuste</label>
            <select id="ajusteTipo" class="form-control">
              <option>Merma por decantación / filtrado</option>
              <option>Toma de muestra para laboratorio externo</option>
              <option>Corrección de pesaje en tanque</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="ajusteKg">Cantidad a ajustar (kg)</label>
            <input type="number" id="ajusteKg" class="form-control" value="1.50" step="0.01">
          </div>
        </div>
      `,
      primaryBtnText: 'Registrar ajuste en bitácora',
      onPrimary: () => {
        closeModal();
        showToast('Ajuste registrado en la bitácora inmutable');
      }
    });
  }

  function openNewProductorModal() {
    openModal({
      title: 'Registrar nuevo productor apícola',
      subtitle: 'Ingreso al padrón oficial de la cooperativa regional.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="newProdName">Nombre completo del apicultor <span class="req">*</span></label>
            <input type="text" id="newProdName" class="form-control" placeholder="Ej. Don Marcelino Canché" value="">
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="form-label" for="newProdLoc">Comunidad / Municipio <span class="req">*</span></label>
              <input type="text" id="newProdLoc" class="form-control" placeholder="Ej. Santa Elena" value="">
            </div>
            <div class="form-group">
              <label class="form-label" for="newProdApiario">Nombre de su apiario</label>
              <input type="text" id="newProdApiario" class="form-control" placeholder="Ej. Apiario El Tajonal" value="">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="newProdPhone">Teléfono de contacto</label>
            <input type="tel" id="newProdPhone" class="form-control" placeholder="Ej. 981 123 4567" value="">
          </div>
        </div>
      `,
      primaryBtnText: 'Guardar en padrón',
      onPrimary: () => {
        const nameInput = document.getElementById('newProdName');
        const locInput = document.getElementById('newProdLoc');
        const name = nameInput?.value.trim() || 'Nuevo Apicultor';
        const loc = locInput?.value.trim() || 'Región Apícola';
        const store = getStore();
        const newId = `PROD-${String((store.organizacion.productoresList?.length || 0) + 1).padStart(3, '0')}`;
        if (!store.organizacion.productoresList) store.organizacion.productoresList = [];
        store.organizacion.productoresList.push({
          id: newId,
          nombre: name,
          ubicacion: loc,
          aportacionKg: 0.00,
          estado: 'Cuenta vinculada'
        });
        store.organizacion.productoresVinculados = store.organizacion.productoresList.length;
        saveStore(store);
        closeModal();
        showToast(`¡Productor ${name} (${newId}) registrado en el padrón!`);
        renderCurrentScreen();
      }
    });
  }

  function openProductorFichaModal(prodId) {
    const store = getStore();
    const prod = (store.organizacion.productoresList || []).find(p => p.id === prodId) || {
      id: prodId,
      nombre: 'Mateo Pech Chan',
      ubicacion: 'Región Apícola Centro',
      aportacionKg: 100.00,
      estado: 'Cuenta vinculada'
    };

    openModal({
      title: `Ficha Técnica · ${prod.nombre}`,
      subtitle: `Registro oficial de productor apícola (${prod.id})`,
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div class="ticket-receipt" style="margin-bottom: 0;">
            <div class="ticket-header">
              <div>
                <div class="ticket-folio">${prod.id}</div>
                <div class="ticket-date">${prod.ubicacion} · Padrón Vigente 2026</div>
              </div>
              <div class="glyph-seal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span>Socio Activo</span>
              </div>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Apicultor titular:</span>
              <span class="value" style="color: var(--jade-selva); font-weight: 750;">${escapeHtml(prod.nombre)}</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Aportación histórica:</span>
              <span class="value" style="color: var(--miel-viva); font-size: 17px; font-weight: 800;">${prod.aportacionKg.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Estatus de cuenta:</span>
              <span class="value"><span class="badge badge-success">${escapeHtml(prod.estado)}</span></span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Certificación botánica:</span>
              <span class="value">Miel de Selva sin agroquímicos</span>
            </div>
          </div>
          <div style="font-size: 12.5px; color: var(--muted); line-height: 1.45;">
            El apicultor cuenta con registro de trazabilidad en colmenas y verificación directa en báscula de acopio.
          </div>
        </div>
      `,
      primaryBtnText: 'Cerrar ficha'
    });
  }

  function openNewClienteModal() {
    openModal({
      title: 'Registrar nuevo comprador o cliente',
      subtitle: 'Alta en el catálogo de comercialización y contratos.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="newCliName">Razón social o Empresa <span class="req">*</span></label>
            <input type="text" id="newCliName" class="form-control" placeholder="Ej. Distribuidora Orgánica de México" value="">
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="form-label" for="newCliType">Tipo de comprador</label>
              <select id="newCliType" class="form-control">
                <option>Envasador Nacional</option>
                <option>Tienda Gourmet / Orgánica</option>
                <option>Comprador Internacional</option>
                <option>Distribuidor Regional</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="newCliCity">Ciudad / País</label>
              <input type="text" id="newCliCity" class="form-control" placeholder="Ej. Guadalajara, Jal." value="">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="newCliContact">Contacto principal</label>
            <input type="text" id="newCliContact" class="form-control" placeholder="Ej. Lic. Laura Mendoza" value="">
          </div>
        </div>
      `,
      primaryBtnText: 'Registrar en cartera',
      onPrimary: () => {
        const nameInput = document.getElementById('newCliName');
        const typeInput = document.getElementById('newCliType');
        const cityInput = document.getElementById('newCliCity');
        const contactInput = document.getElementById('newCliContact');
        const name = nameInput?.value.trim() || 'Nuevo Cliente';
        const store = getStore();
        const newId = `CLI-${String((store.organizacion.clientesList?.length || 0) + 1).padStart(3, '0')}`;
        if (!store.organizacion.clientesList) store.organizacion.clientesList = [];
        store.organizacion.clientesList.push({
          id: newId,
          nombre: name,
          tipo: typeInput?.value || 'Envasador Nacional',
          contacto: contactInput?.value || 'Contacto Comercial',
          ciudad: cityInput?.value || 'México',
          pedidosActivos: 0,
          saldoPorCobrar: 0
        });
        saveStore(store);
        closeModal();
        showToast(`¡Cliente ${name} (${newId}) registrado con éxito!`);
        renderCurrentScreen();
      }
    });
  }

  function openInviteMemberModal() {
    openModal({
      title: 'Invitar integrante al equipo',
      subtitle: 'Asignar acceso y funciones operativas dentro del espacio.',
      contentHtml: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="newMemName">Nombre del integrante <span class="req">*</span></label>
            <input type="text" id="newMemName" class="form-control" placeholder="Ej. Andrés Pech May" value="">
          </div>
          <div class="form-group">
            <label class="form-label" for="newMemEmail">Correo electrónico <span class="req">*</span></label>
            <input type="email" id="newMemEmail" class="form-control" placeholder="correo@cooperalote.mx" value="">
          </div>
          <div class="form-group">
            <label class="form-label" for="newMemRole">Rol en la cooperativa <span class="req">*</span></label>
            <select id="newMemRole" class="form-control">
              <option value="Operador de Báscula">Operador de Báscula y Rampa de Acopio</option>
              <option value="Responsable de Almacén">Responsable de Almacén y Lotes</option>
              <option value="Comercialización">Comercialización y Facturación</option>
              <option value="Auditor Sanitario">Auditor Sanitario / Control de Calidad</option>
            </select>
          </div>
        </div>
      `,
      primaryBtnText: 'Enviar invitación',
      onPrimary: () => {
        const nameInput = document.getElementById('newMemName');
        const emailInput = document.getElementById('newMemEmail');
        const roleInput = document.getElementById('newMemRole');
        const name = nameInput?.value.trim() || 'Nuevo Integrante';
        const email = emailInput?.value.trim() || 'correo@cooperalote.mx';
        const role = roleInput?.value || 'Operador de Báscula';
        const store = getStore();
        if (!store.organizacion.equipoList) store.organizacion.equipoList = [];
        store.organizacion.equipoList.push({
          nombre: name,
          correo: email,
          rol: role,
          alcance: 'Operaciones asignadas'
        });
        saveStore(store);
        closeModal();
        showToast(`¡Invitación enviada a ${email} para el rol de ${role}!`);
        renderCurrentScreen();
      }
    });
  }

  function openViewTicketModal({ folio, fecha, tipo, kg, origen, sello = 'Certificado' }) {
    openModal({
      title: 'Comprobante Oficial de Báscula',
      subtitle: `Registro digital inmutable · Folio ${folio}`,
      contentHtml: `
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${escapeHtml(folio)}</div>
              <div class="ticket-date">${escapeHtml(fecha)} · Báscula Certificada 500kg</div>
            </div>
            <div class="glyph-seal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>
              <span>${escapeHtml(sello)}</span>
            </div>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Tipo de movimiento:</span>
            <span class="value">${escapeHtml(tipo)}</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Kilos netos acreditados:</span>
            <span class="value" style="color: var(--jade-selva); font-size: 19px; font-weight: 800;">${kg.toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Procedencia:</span>
            <span class="value">${escapeHtml(origen)}</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Sello criptográfico:</span>
            <span class="value" style="font-family: var(--font-mono); font-size: 11px; color: var(--muted);">SHA-256: 8f9b...a12c</span>
          </div>
        </div>
      `,
      primaryBtnText: 'Imprimir comprobante',
      onPrimary: () => {
        window.print();
      },
      secondaryBtnText: 'Cerrar'
    });
  }

  function openLabCertModal(certCode) {
    openModal({
      title: 'Dictamen de Análisis de Calidad y Pureza',
      subtitle: `Laboratorio Certificado · Folio ${certCode}`,
      contentHtml: `
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${certCode}</div>
              <div class="ticket-date">Inspección de Lote · Norma Internacional EU</div>
            </div>
            <div class="glyph-seal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>100% Pura</span>
            </div>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Humedad en refractómetro:</span>
            <span class="value" style="color: #10B981; font-weight: 750;">18.2% (Norma EU: ≤ 19.0%)</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Hidroximetilfurfural (HMF):</span>
            <span class="value" style="color: #10B981;">11.4 mg/kg (Límite: ≤ 40 mg/kg)</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Adulteración con C4 (maíz/caña):</span>
            <span class="value" style="color: var(--jade-selva); font-weight: 750;">Negativo (< 1.0%)</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Origen botánico:</span>
            <span class="value">Multiflora Silvestre (Tajonal / Dzidzilché)</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Dictamen final:</span>
            <span class="value"><span class="badge badge-success">APROBADO PARA EXPORTACIÓN</span></span>
          </div>
        </div>
      `,
      primaryBtnText: 'Descargar dictamen PDF',
      onPrimary: () => {
        showToast('Descargando dictamen oficial de laboratorio...');
        closeModal();
      },
      secondaryBtnText: 'Cerrar'
    });
  }

  function syncOfflineRecord(recordId) {
    const store = getStore();
    const idx = (store.organizacion.offlineQueue || []).findIndex(r => r.id === recordId);
    if (idx !== -1) {
      store.organizacion.offlineQueue.splice(idx, 1);
      saveStore(store);
      showToast(`¡Registro ${recordId} sincronizado con el servidor de la cooperativa!`);
      renderCurrentScreen();
    }
  }

  function syncAllOfflineQueue() {
    const store = getStore();
    const count = store.organizacion.offlineQueue?.length || 0;
    store.organizacion.offlineQueue = [];
    saveStore(store);
    showToast(`¡Sincronización completada! ${count} registros integrados en la base de datos central.`);
    renderCurrentScreen();
  }

  function toggleMobileSheet(force) {
    const backdrop = document.getElementById('mobileSheetBackdrop');
    const sheet = document.getElementById('mobileTabsSheet');
    const list = document.getElementById('mobileSheetTabsList');
    const title = document.getElementById('mobileSheetTitle');
    const isOpen = sheet?.classList.contains('is-open');
    const targetState = typeof force === 'boolean' ? force : !isOpen;

    if (targetState) {
      const roleConfig = ROLE_NAV[appState.currentRole] || ROLE_NAV.productor;
      if (title) title.textContent = `Pantallas de ${roleConfig.roleTitle}`;
      if (list) {
        list.innerHTML = roleConfig.items.map(item => `
          <button type="button" class="navbar-dropdown-item ${item.id === appState.currentScreen ? 'active' : ''}" onclick="window.CooperaLote.navigateTo('${item.id}'); window.CooperaLote.toggleMobileSheet(false);" style="padding: 10px 14px; font-size: 14px;">
            <span style="display: inline-flex; align-items: center; color: #0F3D30;">${item.icon}</span>
            <div>
              <div style="font-weight: 750;">${escapeHtml(item.title)}</div>
              <div style="font-size: 12px; color: #64748B;">${escapeHtml(item.desc)}</div>
            </div>
          </button>
        `).join('');
      }
      backdrop?.classList.add('is-open');
      sheet?.classList.add('is-open');
    } else {
      backdrop?.classList.remove('is-open');
      sheet?.classList.remove('is-open');
    }
  }

  function toggleUserMenu() {
    const dropdown = document.getElementById('navbarUserDropdown');
    dropdown?.classList.toggle('is-open');
  }

  function logout() {
    document.getElementById('navbarUserDropdown')?.classList.remove('is-open');
    openModal({
      title: '¿Cerrar sesión en CooperaLote?',
      subtitle: 'Podrás volver a ingresar seleccionando tu usuario o cambiando de cuenta.',
      contentHtml: `<p style="margin: 0; color: #475569;">Tus datos de simulación locales se conservan intactos en este navegador.</p>`,
      primaryBtnText: 'Sí, salir a la pantalla de acceso',
      onPrimary: () => {
        closeModal();
        setRole('acceso');
        navigateTo('A01');
        showToast('Sesión cerrada correctamente');
      }
    });
  }

  // ==========================================
  // INICIALIZACIÓN DE LA APLICACIÓN
  // ==========================================

  function adjustStepper(inputId, delta) {
    const input = document.getElementById(inputId);
    if (!input) return;
    let current = parseFloat(input.value) || 0;
    current = Math.max(0.5, current + delta);
    input.value = current.toFixed(1);
  }

  function setStepperVal(inputId, val) {
    const input = document.getElementById(inputId);
    if (!input) return;
    let current = parseFloat(input.value) || 0;
    current += val;
    input.value = current.toFixed(1);
  }

  function onBasculaWeightChange(recId, declaredKg, currentValStr) {
    const currentVal = parseFloat(currentValStr) || 0;
    const digitsEl = document.getElementById(`lcdDigits_${recId}`);
    const compValEl = document.getElementById(`compVal_${recId}`);
    const compDiffMsgEl = document.getElementById(`compDiffMsg_${recId}`);
    const diffAlertBox = document.getElementById(`diffAlertLive_${recId}`);
    const diffAlertText = document.getElementById(`diffAlertText_${recId}`);
    const btnTextEl = document.getElementById(`btnTextBascula_${recId}`);

    if (digitsEl) digitsEl.textContent = currentVal.toFixed(2);
    if (compValEl) compValEl.textContent = `${currentVal.toFixed(2)} kg`;

    const diff = declaredKg - currentVal;

    if (Math.abs(diff) < 0.05) {
      if (compDiffMsgEl) {
        compDiffMsgEl.textContent = 'Pesaje exacto sin diferencias';
        compDiffMsgEl.style.color = 'var(--jade-selva)';
      }
      if (diffAlertBox) diffAlertBox.style.display = 'none';
      if (btnTextEl) btnTextEl.textContent = 'Certificar pesaje completo y acreditar a bodega';
    } else {
      const isMissing = diff > 0;
      if (compDiffMsgEl) {
        compDiffMsgEl.textContent = `Diferencia de ${Math.abs(diff).toFixed(2)} kg (${isMissing ? 'falta' : 'excedente'})`;
        compDiffMsgEl.style.color = 'var(--tierra-roja)';
      }
      if (diffAlertBox) diffAlertBox.style.display = 'block';
      if (diffAlertText) {
        diffAlertText.innerHTML = `
          <strong>Diferencia de ${Math.abs(diff).toFixed(2)} kg detectada en báscula.</strong><br>
          Declarado por apicultor: <strong>${declaredKg.toFixed(2)} kg</strong> · Pesado en plataforma: <strong>${currentVal.toFixed(2)} kg</strong>.<br>
          ${isMissing ? `Faltan ${diff.toFixed(2)} kg. No se pierden: quedarán registrados en conciliación transparente con Don Donaciano.` : `Excedente de ${Math.abs(diff).toFixed(2)} kg a favor del apicultor.`}
        `;
      }
      if (btnTextEl) btnTextEl.textContent = `Certificar con diferencia de ${Math.abs(diff).toFixed(2)} kg y registrar conciliación`;
    }
  }

  // Métodos de simulación y workflow cooperativo reactivo

  function toggleSpaceDropdown() {
    const dropdown = document.getElementById('navbarSpaceDropdown');
    dropdown?.classList.toggle('is-open');
  }

  function switchWorkspace(role) {
    document.getElementById('navbarSpaceDropdown')?.classList.remove('is-open');
    setRole(role);
  }

  CooperaLote.showToast = showToast;
  CooperaLote.openModal = openModal;
  CooperaLote.closeModal = closeModal;
  CooperaLote.openCreateSpaceModal = openCreateSpaceModal;
  CooperaLote.openCheckInviteModal = openCheckInviteModal;
  CooperaLote.openProfileModal = openProfileModal;
  CooperaLote.openApicolaGuideModal = openApicolaGuideModal;
  CooperaLote.openAjusteModal = openAjusteModal;
  CooperaLote.openNewProductorModal = openNewProductorModal;
  CooperaLote.openProductorFichaModal = openProductorFichaModal;
  CooperaLote.openNewClienteModal = openNewClienteModal;
  CooperaLote.openInviteMemberModal = openInviteMemberModal;
  CooperaLote.openViewTicketModal = openViewTicketModal;
  CooperaLote.openLabCertModal = openLabCertModal;
  CooperaLote.toggleMobileSheet = toggleMobileSheet;
  CooperaLote.toggleUserMenu = toggleUserMenu;
  CooperaLote.logout = logout;
  CooperaLote.adjustStepper = adjustStepper;
  CooperaLote.setStepperVal = setStepperVal;
  CooperaLote.onBasculaWeightChange = onBasculaWeightChange;
  CooperaLote.toggleSpaceDropdown = toggleSpaceDropdown;
  CooperaLote.switchWorkspace = switchWorkspace;
  CooperaLote.renderBeelinSvg = renderBeelinSvg;
  CooperaLote.openBeelinHelp = openBeelinHelp;
  CooperaLote.toggleBeelinAssistant = toggleBeelinAssistant;
  CooperaLote.updateBeelinContext = updateBeelinContext;
})(typeof window !== 'undefined' ? window : globalThis);
