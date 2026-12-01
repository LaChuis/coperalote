/**
 * CooperaLote - Transición de Espacios con Panal de Miel (Beehive Screen Wipe)
 * 
 * Genera una animación rápida (~450ms total) donde celdas hexagonales
 * se construyen rápidamente en onda orgánica, tapan la pantalla para
 * conmutar la vista sin saltos visuales, y luego se retiran suavemente.
 * 
 * Si el usuario tiene activo prefers-reduced-motion, la conmutación es inmediata.
 */

let overlayElement = null;
let animando = false;

function esEntornoNavegador() {
  return Boolean(
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    typeof window.requestAnimationFrame === 'function' &&
    document.body &&
    typeof document.createElement === 'function' &&
    typeof window.matchMedia === 'function'
  );
}

function reduceMovimiento() {
  return Boolean(
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function crearOverlay() {
  if (overlayElement) return overlayElement;

  const cont = document.createElement('div');
  cont.id = 'honeycombTransitionOverlay';
  cont.className = 'honeycomb-transition';
  if (typeof cont.setAttribute === 'function') {
    cont.setAttribute('aria-hidden', 'true');
  }

  // Matriz geométrica canónica de panal de abejas (flat-topped: lados horizontales superior e inferior)
  // Idéntica a la geometría de los panales esquineros oficiales (imgs/honeycomb-corner-*.svg)
  const R = 64;
  const gap = 4.5;
  const rDraw = R - gap / Math.sqrt(3); // ~61.4px con holgura uniforme de 4.5px entre celdas
  const H = (R * Math.sqrt(3)) / 2;    // ~55.43px apotema
  const dx = 1.5 * R;                  // 96px entre columnas
  const dy = 2 * H;                    // ~110.85px entre filas
  const cols = 15;
  const rows = 10;

  const hexPolys = [];
  // 6 vértices con orientación flat-topped auténtica de panal (lados superior e inferior planos y horizontales)
  const angles = [240, 300, 0, 60, 120, 180];

  for (let c = 0; c < cols; c++) {
    const cx = (c - 1) * dx;
    const yOffset = (c % 2 === 1) ? H : 0;

    for (let r = 0; r < rows; r++) {
      const cy = (r - 0.8) * dy + yOffset;

      // Distancia al centro para la onda radial natural
      const distCentro = Math.hypot(c - 6.5, r - 4.5);
      const delayMs = Math.round(distCentro * 16);

      const pts = angles.map(deg => {
        const rad = (deg * Math.PI) / 180;
        const px = (cx + rDraw * Math.cos(rad)).toFixed(1);
        const py = (cy + rDraw * Math.sin(rad)).toFixed(1);
        return `${px},${py}`;
      }).join(' ');

      // Distribución alternada de tonos suaves de miel y cera virgen
      const gradIndex = ((c * 3 + r) % 3) + 1;

      hexPolys.push(
        `<polygon class="ht-cell ht-cell-${gradIndex}" points="${pts}" fill="url(#htHoney${gradIndex})" style="--cx:${cx.toFixed(1)}px; --cy:${cy.toFixed(1)}px; --delay:${delayMs}ms;" />`
      );
    }
  }

  cont.innerHTML = `
    <div class="ht-backdrop"></div>
    <svg class="ht-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <!-- 1. Miel dorada artesanal suave y descansada -->
        <linearGradient id="htHoney1" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FCF6E8" />
          <stop offset="45%" stop-color="#F7E6C4" />
          <stop offset="100%" stop-color="#EED2A2" />
        </linearGradient>

        <!-- 2. Miel tibia de cera virgen natural -->
        <linearGradient id="htHoney2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FBF2DD" />
          <stop offset="50%" stop-color="#F3DEB5" />
          <stop offset="100%" stop-color="#E8C892" />
        </linearGradient>

        <!-- 3. Néctar suave de monte peninsular -->
        <linearGradient id="htHoney3" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFBF2" />
          <stop offset="40%" stop-color="#F9ECD2" />
          <stop offset="100%" stop-color="#EFD6A8" />
        </linearGradient>
      </defs>
      <g class="ht-grid">
        ${hexPolys.join('\n')}
      </g>
    </svg>
    <div class="ht-center-badge">
      <div class="ht-badge-hex">
        <svg class="ht-badge-icon" viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round">
          <!-- Hexágono flat-topped coherente con la geometría del panal -->
          <polygon points="6,4 18,4 23,12 18,20 6,20 1,12" fill="#0F3D30" stroke="#FFFFFF" stroke-width="1.8"/>
          <circle cx="12" cy="12" r="3" fill="#E5CCA0"/>
        </svg>
        <img src="imgs/beelin/beelin-flying.png" alt="Beely volando" class="ht-badge-bee" draggable="false" />
      </div>
    </div>
  `;

  const etiqueta = document.createElement('div');
  etiqueta.className = 'ht-loading-label';
  etiqueta.textContent = 'Cargando tu espacio…';
  cont.querySelector('.ht-center-badge').appendChild(etiqueta);

  document.body.appendChild(cont);
  overlayElement = cont;
  return cont;
}

/**
 * Ejecuta la transición de panal entre vistas.
 * @param {Function} alCubrir Callback ejecutado en el pico de cobertura (~220ms).
 * @param {Function} [alTerminar] Callback ejecutado cuando la animación se retira (~460ms).
 */
export function transicionarEspacio(alCubrir, alTerminar) {
  if (!esEntornoNavegador() || reduceMovimiento()) {
    if (alCubrir) alCubrir();
    if (alTerminar) alTerminar();
    return;
  }

  if (animando) {
    if (alCubrir) alCubrir();
    return;
  }

  animando = true;
  const overlay = crearOverlay();

  // Reset y activación inmediata
  overlay.classList.remove('is-leaving');
  overlay.classList.add('is-active', 'is-entering');

  // En el punto de cobertura máxima (210ms), ejecutar la conmutación de pantalla
  setTimeout(() => {
    try {
      if (alCubrir) alCubrir();
    } catch (e) {
      console.error('Error durante la conmutación de espacio:', e);
    }

    // Doble requestAnimationFrame para permitir que el motor gráfico procese el layout
    // de la nueva vista en segundo plano antes de disparar la retirada a 60 FPS
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.remove('is-entering');
        overlay.classList.add('is-leaving');

        setTimeout(() => {
          overlay.classList.remove('is-active', 'is-leaving');
          animando = false;
          if (alTerminar) alTerminar();
        }, 220);
      });
    });
  }, 210);
}

/**
 * Cubre la pantalla con el panal y lo deja ahi, pulsando, mientras se
 * espera algo de duracion impredecible (la primera foto real de Firebase,
 * ver main.js) -a diferencia de transicionarEspacio(), que se retira solo
 * a los ~450ms, esta cobertura se queda activa hasta que se llame a
 * ocultarCargaInicial().
 *
 * Devuelve false (y no hace nada) si no hay DOM o el usuario pidio menos
 * movimiento: en ese caso el llamador debe seguir mostrando su propio
 * indicador de texto, que es lo unico que se ve entonces.
 */
export function mostrarCargaInicial() {
  if (!esEntornoNavegador() || reduceMovimiento()) return false;

  animando = true;
  const overlay = crearOverlay();
  overlay.classList.remove('is-leaving');
  overlay.classList.add('is-active', 'is-entering', 'is-loading');
  return true;
}

/** Retira el panal de carga inicial mostrado por mostrarCargaInicial(). */
export function ocultarCargaInicial() {
  if (!overlayElement) return;

  const overlay = overlayElement;
  overlay.classList.remove('is-loading', 'is-entering');
  overlay.classList.add('is-leaving');

  setTimeout(() => {
    overlay.classList.remove('is-active', 'is-leaving');
    animando = false;
  }, 220);
}
