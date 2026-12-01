/**
 * CooperaLote - Motor de Tour Guiado Beely (Spotlight tipo Video & Recorrido Integral)
 *
 * Flujo:
 * 1. Pantalla de Bienvenida con Beely en Grande:
 *    - Presentación cálida: "¡Hola! Soy Beely, tu asistente apícola en CooperaLote".
 *    - Pregunta al usuario si desea tomar el tour guiado por la app o explorarla por su cuenta.
 * 2. Recorrido Integral y Detallado:
 *    - Explica el Menú Lateral / Barra de navegación (dónde cambiar de espacio, sincronización y grupos).
 *    - Explica los tres grandes pasos del apicultor (Cosecha, Entrega, Comprobantes).
 *    - Explica el saldo en apiario y número héroe.
 *    - Explica la barra segmentada física y los estados de los kilos.
 *    - Explica el botón de asistencia y búsqueda rápida.
 * 3. Adaptado por Espacio:
 *    - P01 (Productor): Apiario, cosechas, entregas y comprobantes.
 *    - O01 (Organización/Acopio): Rampa, báscula, refractómetro y lotes.
 *    - V01 (Comercial): Clientes, pedidos, despachos y cobros.
 *
 * Características Técnicas:
 * - Utiliza las rutas correctas de sprites: `mockups/imgs/beelin/beelin-{pose}.png`.
 * - Camafeo con clip-path perfecto y contenedor sin recortes rígidos.
 * - Barra de progreso continua con temporizador (~5.5s por paso) y controles (Pausa, Anterior, Siguiente, Saltar).
 * - Respeta estrictamente la lista negra de términos apícolas.
 */

import { tourVisto, marcarTourVisto } from './recuerdo.js';
import { renderBeelinAvatar } from './interfaz.js';
import { escapeHtml } from '../core/html.js';

export const TOUR_SCRIPTS = {
  P01: {
    espacioTitulo: 'Mi Producción · Productor',
    saludo: '¡Hola! Soy Beely, tu asistente apícola',
    introduccion: 'Te daré la bienvenida a CooperaLote. ¿Deseas hacer un tour guiado interactivo para conocer cómo registrar tu cosecha, preparar tus entregas y moverte por el sistema?',
    pasos: [
      {
        titulo: 'La barra lateral y cambio de espacio',
        mensaje: 'Aquí en la barra lateral puedes cambiar entre tu espacio propio de apiario y las cooperativas a las que estés vinculado.',
        pose: 'pointing',
        targetSelector: '.sidebar-space-card',
        duracionMs: 5500
      },
      {
        titulo: 'Módulos y navegación del apicultor',
        mensaje: 'En estos grupos encuentras tu resumen, tus registros de cosecha en apiario, tus notas de entrega y tus comprobantes.',
        pose: 'teaching',
        targetSelector: '#sidebarNavGroups',
        duracionMs: 5500
      },
      {
        titulo: 'Sincronización y modo sin conexión',
        mensaje: '¿Estás en el monte sin señal de celular? No te preocupes. Todo lo que anotes se guarda en este dispositivo y se envía al volver a tener red.',
        pose: 'flying',
        targetSelector: '#sidebarSyncStatus',
        duracionMs: 5500
      },
      {
        titulo: 'Los 3 pasos del apicultor',
        mensaje: 'El flujo de trabajo es muy sencillo: anotas tu cosecha en colmena, preparas tu remisión con folio y guardas tus comprobantes sellados.',
        pose: 'sign',
        targetSelector: '#p01GuidedDeck',
        duracionMs: 5500
      },
      {
        titulo: 'Miel disponible en apiario',
        mensaje: 'Este panel te muestra los kilos netos en tambores de tu apiario y la distribución física de toda tu miel.',
        pose: 'honey',
        targetSelector: '#p01HeroKilosCard',
        duracionMs: 5500
      },
      {
        titulo: 'Tu siguiente paso inteligente',
        mensaje: 'Beely te indica siempre qué conviene hacer ahora: registrar nueva miel o revisar si hay notas pendientes con Don Donaciano.',
        pose: 'thumbsup',
        targetSelector: '#p01NextStepBox',
        duracionMs: 5500
      },
      {
        titulo: 'Aquí estoy para cualquier duda',
        mensaje: 'En cualquier momento puedes tocar mi burbuja para hacerme preguntas o abrir la guía paso a paso. ¡Mucho éxito en tu cosecha!',
        pose: 'waving',
        targetSelector: '#beelinAvatarBtn',
        duracionMs: 5500
      }
    ]
  },
  O01: {
    espacioTitulo: 'Centro de Acopio y Báscula',
    saludo: '¡Hola! Soy Beely, tu asistente apícola',
    introduccion: 'Bienvenido al Centro de Acopio de la cooperativa. ¿Quieres que te muestre cómo opera la recepción en báscula, la rampa y los lotes?',
    pasos: [
      {
        titulo: 'Menú operativo y padrón',
        mensaje: 'En la barra lateral tienes acceso al padrón de apicultores, la báscula de rampa, los lotes en almacén y el archivo de evidencias.',
        pose: 'pointing',
        targetSelector: '#sidebarNavGroups',
        duracionMs: 5500
      },
      {
        titulo: 'Consola técnica y estado del acopio',
        mensaje: 'Esta cabecera resume la nave activa, la ubicación y te da botones rápidos para recibir entregas o formar un nuevo lote.',
        pose: 'sign',
        targetSelector: '#o01CockpitConsole',
        duracionMs: 5500
      },
      {
        titulo: 'Balance estricto de bodega',
        mensaje: 'Cálculo de masa inmutable: las entradas pesadas menos las salidas y mermas registradas dan exactamente la existencia en bodega.',
        pose: 'teaching',
        targetSelector: '#o01BalanceMasaCard',
        duracionMs: 5500
      },
      {
        titulo: 'Cola de rampa y pesaje',
        mensaje: 'Aquí atiendes a los apicultores en turno. Capturas la pesada bruta, descuentas la tara y anotas la humedad del refractómetro.',
        pose: 'inspect',
        targetSelector: '#o01RampaPesajeCard',
        duracionMs: 5500
      },
      {
        titulo: 'Lotes consolidados en almacén',
        mensaje: 'La miel homogénea se agrupa en tanques con trazabilidad completa para conocer qué socios aportaron a cada lote.',
        pose: 'thumbsup',
        targetSelector: '#o01LotesAlmacenCard',
        duracionMs: 5500
      }
    ]
  },
  V01: {
    espacioTitulo: 'Área Comercial y Ventas',
    saludo: '¡Hola! Soy Beely, tu asistente apícola',
    introduccion: 'Bienvenido al módulo comercial. ¿Deseas hacer un recorrido guiado para conocer cómo administrar la cartera de clientes, despachos y cobros?',
    pasos: [
      {
        titulo: 'Navegación del área comercial',
        mensaje: 'Desde el menú lateral puedes acceder a la cartera de clientes mayoristas, la lista de pedidos, despachos de almacén y cobros.',
        pose: 'pointing',
        targetSelector: '#sidebarNavGroups',
        duracionMs: 5500
      },
      {
        titulo: 'Área comercial y contratos',
        mensaje: 'Aquí supervisas los contratos mayoristas, pedidos de tiendas gourmet y exportaciones de miel peninsular.',
        pose: 'sign',
        targetSelector: '#v01HeaderConsole',
        duracionMs: 5500
      },
      {
        titulo: 'Tira de saldos financieros',
        mensaje: 'Monitorea en tiempo real los cobros pendientes, el total cobrado en moneda nacional y el volumen en kilos comprometido.',
        pose: 'teaching',
        targetSelector: '#v01SaldosFinancieros',
        duracionMs: 5500
      },
      {
        titulo: 'Pipeline de tres estados',
        mensaje: 'Cada pedido avanza de forma clara e independiente: preparación en almacén, salida física y liquidación de cobro.',
        pose: 'thumbsup',
        targetSelector: '#v01PipelineVentas',
        duracionMs: 5500
      }
    ]
  }
};

class TourEngine {
  constructor() {
    this.activo = false;
    this.pausado = false;
    this.espacioActual = null;
    this.pasoIndex = 0;
    this.timer = null;
    this.tiempoRestanteMs = 0;
    this.inicioPaso = 0;
    this.overlayEl = null;
    this.selectorActual = null;
    this.rafId = null;
    this.onScrollOrResize = null;
  }

  iniciar(espacioId, forzar = false) {
    if (!TOUR_SCRIPTS[espacioId]) return;
    if (!forzar && tourVisto(espacioId)) return;

    this.detener();
    this.espacioActual = espacioId;
    this.pasoIndex = 0;
    this.activo = true;
    this.pausado = false;

    this.crearOverlay();
    this.iniciarListeners();
    // Siempre iniciar con la presentación en grande de Beely
    this.mostrarPresentacionInicial();
  }

  iniciarListeners() {
    this.removerListeners();
    this.onScrollOrResize = () => {
      if (this.activo && this.selectorActual) {
        if (this.rafId) cancelAnimationFrame(this.rafId);
        this.rafId = requestAnimationFrame(() => {
          this.ajustarMascaraSvg(this.selectorActual);
        });
      }
    };
    window.addEventListener('scroll', this.onScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', this.onScrollOrResize, { passive: true });
  }

  removerListeners() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.onScrollOrResize) {
      window.removeEventListener('scroll', this.onScrollOrResize, { capture: true });
      window.removeEventListener('resize', this.onScrollOrResize);
      this.onScrollOrResize = null;
    }
  }

  crearOverlay() {
    let el = document.getElementById('beelyTourOverlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'beelyTourOverlay';
      el.className = 'beely-tour-overlay';
      document.body.appendChild(el);
    }
    this.overlayEl = el;
  }

  /**
   * Pantalla Inicial de Presentación con Beely en Grande
   */
  mostrarPresentacionInicial() {
    if (!this.overlayEl || !this.espacioActual) return;
    const config = TOUR_SCRIPTS[this.espacioActual];

    this.overlayEl.classList.remove('is-step-mode');
    this.overlayEl.innerHTML = `
      <div class="beely-spotlight-backdrop"></div>

      <div class="beely-welcome-dialog" id="beelyWelcomeDialog">
        <!-- Camafeo de Beely en Grande (150px) -->
        <div class="beely-welcome-avatar-wrapper">
          <div class="beely-welcome-cameo">
            ${renderBeelinAvatar('waving', 140)}
          </div>
          <div class="beely-welcome-sparkle">✨</div>
        </div>

        <div class="beely-welcome-text-side">
          <span class="beely-welcome-badge">${escapeHtml(config.espacioTitulo)}</span>
          <h2 class="beely-welcome-title">${escapeHtml(config.saludo)}</h2>
          <p class="beely-welcome-desc">${escapeHtml(config.introduccion)}</p>

          <div class="beely-welcome-actions">
            <button type="button" class="btn-primary beely-btn-start-tour" id="btnStartTourNow">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>Sí, iniciar tour guiado</span>
            </button>
            <button type="button" class="btn-secondary beely-btn-skip-tour" id="btnSkipTourInitial">
              <span>Explorar por mi cuenta</span>
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnStartTourNow')?.addEventListener('click', () => {
      this.mostrarPaso(0);
    });

    document.getElementById('btnSkipTourInitial')?.addEventListener('click', () => {
      this.finalizar();
    });
  }

  mostrarPaso(index) {
    if (!this.activo || !this.espacioActual) return;
    const config = TOUR_SCRIPTS[this.espacioActual];
    if (index < 0 || index >= config.pasos.length) {
      this.finalizar();
      return;
    }

    this.pasoIndex = index;
    this.pausado = false;
    const paso = config.pasos[index];
    const totalPasos = config.pasos.length;
    const duracion = paso.duracionMs || 5500;

    // Resaltar elemento objetivo si existe
    this.actualizarSpotlight(paso.targetSelector);

    this.overlayEl.classList.add('is-step-mode');
    this.overlayEl.innerHTML = `
      <!-- Recorte SVG real que deja la ventana seleccionada 100% nítida -->
      <svg class="beely-spotlight-svg" id="beelySpotlightSvg" viewBox="0 0 ${window.innerWidth || 1920} ${window.innerHeight || 1080}" preserveAspectRatio="none">
        <defs>
          <mask id="beelySpotlightMask">
            <!-- Relleno blanco: todo cubierto -->
            <rect x="0" y="0" width="100%" height="100%" fill="#FFFFFF" />
            <!-- Recorte negro: área transparente 100% nítida -->
            <rect id="beelyMaskHole" x="0" y="0" width="0" height="0" rx="14" fill="#000000" />
          </mask>
        </defs>
        <!-- Rectángulo oscuro con la máscara aplicada -->
        <rect x="0" y="0" width="100%" height="100%" fill="rgba(15, 23, 20, 0.65)" mask="url(#beelySpotlightMask)" />
      </svg>

      <!-- Tarjeta Flotante Estilo Apple -->
      <div class="beely-tour-card" id="beelyTourCard">
        <!-- Barra de progreso continua superior -->
        <div class="beely-tour-progress-track">
          <div class="beely-tour-progress-bar" id="beelyTourProgressBar" style="animation-duration: ${duracion}ms;"></div>
        </div>

        <div class="beely-tour-card-body">
          <!-- Camafeo de Beely -->
          <div class="beely-tour-cameo">
            <div class="beely-tour-cameo-circle">
              ${renderBeelinAvatar(paso.pose || 'waving', 82)}
            </div>
            <div class="beely-tour-badge-online"></div>
          </div>

          <!-- Contenido del texto -->
          <div class="beely-tour-content">
            <div class="beely-tour-top-meta">
              <span class="beely-tour-tag">BEELY · GUÍA EN VIVO</span>
              <span class="beely-tour-step-counter">Paso ${index + 1} de ${totalPasos}</span>
            </div>
            <h3 class="beely-tour-title">${escapeHtml(paso.titulo)}</h3>
            <p class="beely-tour-msg">${escapeHtml(paso.mensaje)}</p>

            <!-- Controles tipo reproductor / Apple pill -->
            <div class="beely-tour-controls">
              <div class="beely-tour-nav-buttons">
                <button type="button" class="beely-tour-btn-icon" id="btnTourPrev" ${index === 0 ? 'disabled' : ''} title="Paso anterior">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <button type="button" class="beely-tour-btn-icon" id="btnTourPause" title="Pausar o reanudar">
                  <svg id="tourPauseIcon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                </button>
                <button type="button" class="beely-tour-btn-primary" id="btnTourNext">
                  <span>${index === totalPasos - 1 ? 'Finalizar' : 'Siguiente'}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>

              <button type="button" class="beely-tour-btn-skip" id="btnTourSkip">
                Saltar tour
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Ajustar posición del recorte en el SVG
    this.ajustarMascaraSvg(paso.targetSelector);

    // Conectar eventos de los botones
    document.getElementById('btnTourPrev')?.addEventListener('click', () => {
      this.mostrarPaso(this.pasoIndex - 1);
    });

    document.getElementById('btnTourNext')?.addEventListener('click', () => {
      this.mostrarPaso(this.pasoIndex + 1);
    });

    document.getElementById('btnTourPause')?.addEventListener('click', () => {
      this.togglePausa();
    });

    document.getElementById('btnTourSkip')?.addEventListener('click', () => {
      this.finalizar();
    });

    // Iniciar temporizador automático para pasar como video
    this.iniciarTemporizador(duracion);
  }

  ajustarMascaraSvg(selector) {
    const hole = document.getElementById('beelyMaskHole');
    const svg = document.getElementById('beelySpotlightSvg');
    if (!hole || !svg) return;

    if (!selector) {
      hole.setAttribute('width', '0');
      hole.setAttribute('height', '0');
      return;
    }

    const target = document.querySelector(selector);
    if (!target) {
      hole.setAttribute('width', '0');
      hole.setAttribute('height', '0');
      return;
    }

    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      hole.setAttribute('width', '0');
      hole.setAttribute('height', '0');
      return;
    }

    const pad = 8;
    const x = Math.max(2, rect.left - pad);
    const y = Math.max(2, rect.top - pad);
    const w = Math.max(0, Math.min((window.innerWidth || 1920) - x - 4, rect.width + pad * 2));
    const h = Math.max(0, Math.min((window.innerHeight || 1080) - y - 4, rect.height + pad * 2));

    const compStyle = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(target) : null;
    const isRound = target.classList.contains('beelin-avatar-btn') ||
                    target.id === 'beelinAvatarBtn' ||
                    (compStyle && (compStyle.borderRadius.includes('%') || parseFloat(compStyle.borderRadius) >= 30));

    svg.setAttribute('viewBox', `0 0 ${window.innerWidth || 1920} ${window.innerHeight || 1080}`);
    hole.setAttribute('x', String(Math.round(x)));
    hole.setAttribute('y', String(Math.round(y)));
    hole.setAttribute('width', String(Math.round(w)));
    hole.setAttribute('height', String(Math.round(h)));
    hole.setAttribute('rx', isRound ? String(Math.round(Math.min(w, h) / 2)) : '14');
  }

  actualizarSpotlight(selector) {
    this.selectorActual = selector;

    document.querySelectorAll('.beely-spotlight-target').forEach(el => {
      el.classList.remove('beely-spotlight-target');
      if (el.dataset?.tourPrevPosition === 'static' || el.getAttribute?.('data-tour-prev-pos') === 'static') {
        el.style.position = '';
        if (el.dataset) delete el.dataset.tourPrevPosition;
        el.removeAttribute?.('data-tour-prev-pos');
      }
    });

    if (!selector) {
      this.ajustarMascaraSvg(null);
      return;
    }

    const target = document.querySelector(selector);
    if (target) {
      const compPos = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(target).position : '';
      if (compPos === 'static' || !compPos) {
        if (target.dataset) target.dataset.tourPrevPosition = 'static';
        target.setAttribute?.('data-tour-prev-pos', 'static');
        target.style.position = 'relative';
      }

      target.classList.add('beely-spotlight-target');

      // Scroll inteligente centrado (solo si el elemento no es fixed)
      if (compPos !== 'fixed') {
        try {
          const navH = 65;
          const footerH = 160;
          const availableH = window.innerHeight - navH - footerH;
          const rect = target.getBoundingClientRect();
          const elDocY = rect.top + window.scrollY;
          const offset = (availableH > rect.height) ? (availableH - rect.height) / 2 : 16;
          const targetY = Math.max(0, elDocY - navH - offset);

          window.scrollTo({ top: targetY, behavior: 'smooth' });
        } catch {
          // En navegadores antiguos
        }
      }

      this.ajustarMascaraSvg(selector);
      setTimeout(() => this.ajustarMascaraSvg(selector), 50);
      setTimeout(() => this.ajustarMascaraSvg(selector), 160);
      setTimeout(() => this.ajustarMascaraSvg(selector), 350);
    } else {
      this.ajustarMascaraSvg(null);
    }
  }

  iniciarTemporizador(duracionMs) {
    if (this.timer) clearTimeout(this.timer);
    this.inicioPaso = Date.now();
    this.tiempoRestanteMs = duracionMs;
    this.pausado = false;

    this.timer = setTimeout(() => {
      this.mostrarPaso(this.pasoIndex + 1);
    }, duracionMs);
  }

  togglePausa() {
    const bar = document.getElementById('beelyTourProgressBar');
    const pauseIcon = document.getElementById('tourPauseIcon');

    if (!this.pausado) {
      // Pausar
      clearTimeout(this.timer);
      this.tiempoRestanteMs -= (Date.now() - this.inicioPaso);
      this.pausado = true;
      if (bar) bar.style.animationPlayState = 'paused';
      if (pauseIcon) {
        pauseIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"/>';
      }
    } else {
      // Reanudar
      this.pausado = false;
      this.inicioPaso = Date.now();
      if (bar) bar.style.animationPlayState = 'running';
      if (pauseIcon) {
        pauseIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
      }
      this.timer = setTimeout(() => {
        this.mostrarPaso(this.pasoIndex + 1);
      }, Math.max(1000, this.tiempoRestanteMs));
    }
  }

  finalizar() {
    if (this.espacioActual) {
      marcarTourVisto(this.espacioActual);
    }
    this.detener();
  }

  detener() {
    if (this.timer) clearTimeout(this.timer);
    this.activo = false;
    this.pausado = false;
    this.selectorActual = null;
    this.removerListeners();
    document.querySelectorAll('.beely-spotlight-target').forEach(el => {
      el.classList.remove('beely-spotlight-target');
      if (el.dataset?.tourPrevPosition === 'static' || el.getAttribute?.('data-tour-prev-pos') === 'static') {
        el.style.position = '';
        if (el.dataset) delete el.dataset.tourPrevPosition;
        el.removeAttribute?.('data-tour-prev-pos');
      }
    });
    if (this.overlayEl) {
      this.overlayEl.remove();
      this.overlayEl = null;
    }
  }
}

export const beelyTour = new TourEngine();
