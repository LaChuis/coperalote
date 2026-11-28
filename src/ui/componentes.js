/**
 * CooperaLote - Componentes de interfaz.
 *
 * Piezas de marcado que se repiten en las 25 pantallas. Antes vivian copiadas
 * dentro de cada plantilla, con variations de estilo que hacian dificil saber
 * cuando dos pantallas mostraban lo mismo y cuando no.
 *
 * Reglas de esta modulo:
 *  - Son funciones puras que devuelven texto. No tocan el DOM ni el estado.
 *  - El HTML que producen es identico al que reemplazan. La comparacion
 *    `npm run capturar` antes y despues lo demuestra pantalla por pantalla.
 *  - Los valores que vienen del estado se escapan en la pantalla que los usa,
 *    no aqui: este modulo compone, no valida.
 */

/**
 * Tarjeta de indicador: etiqueta, cifra grande, unidad y nota al pie.
 *
 * @param {object} opciones
 * @param {string} opciones.etiqueta   Texto superior.
 * @param {string} opciones.valor      Cifra o texto principal.
 * @param {string} [opciones.unidad]   Unidad entre parentesis (kg, MXN, activos).
 * @param {string} [opciones.detalle]  Nota al pie de la tarjeta.
 * @param {string} [opciones.acento]   Color de la franja superior.
 * @param {string} [opciones.colorValor] Color del valor.
 */
export function statCard({ etiqueta, valor, unidad, detalle, acento, colorValor }) {
  const estiloTarjeta = acento ? ` style="border-top: 3px solid ${acento};"` : '';
  const estiloValor = colorValor ? ` style="${colorValor}"` : '';

  return `<div class="stat-card"${estiloTarjeta}>
  <div class="stat-label">${etiqueta}</div>
  <div class="stat-value"${estiloValor}>${valor}${unidad ? ` <span class="unit">${unidad}</span>` : ''}</div>
  ${detalle ? `<div class="stat-sub">${detalle}</div>` : ''}
</div>`;
}

/**
 * Rejilla de tarjetas de indicador.
 * @param {string[]} tarjetas HTML ya construido con statCard.
 */
export function statsGrid(tarjetas) {
  return `<div class="stats-grid">
${tarjetas.join('\n')}
</div>`;
}

/**
 * Tabla de datos con cabecera y cuerpo.
 *
 * @param {object} opciones
 * @param {string[]} opciones.columnas  Encabezados de la tabla.
 * @param {string[]} opciones.filas     Filas ya construidas (cada una, un <tr>).
 */
export function tabla({ columnas, filas, envuelta = true, idBody = '' }) {
  const cuerpo = Array.isArray(filas) ? filas.join('\n') : filas;
  const contenido = `<table class="data-table">
    <thead>
      <tr>
${columnas.map((columna) => `        <th>${columna}</th>`).join('\n')}
      </tr>
    </thead>
    <tbody${idBody ? ` id="${idBody}"` : ''}>
${cuerpo}
    </tbody>
  </table>`;
  return envuelta ? `<div class="table-container">\n${contenido}\n</div>` : contenido;
}

/**
 * Estado vacio de una pantalla o de una seccion.
 *
 * El componente aporta la estructura; la pantalla aporta el estilo exacto que
 * ya usaba. Asi la extraccion no cambia un solo pixel y, a la vez, las 15
 * variantes quedan nombradas en un solo sitio.
 *
 * @param {object} opciones
 * @param {string} [opciones.titulo]
 * @param {string} [opciones.mensaje]
 * @param {string} [opciones.accionHtml] Boton o contenido de la accion.
 * @param {string} [opciones.clase]      Clase del contenedor ('card' o '').
 * @param {string} [opciones.preliminar] Contenido antes del titular (icono).
 * @param {string} [opciones.estiloContenedor]
 * @param {string} [opciones.estiloTitulo]
 * @param {string} [opciones.estiloMensaje]
 * @param {string} [opciones.estiloPreliminar]
 */
export function estadoVacio({
  titulo,
  mensaje,
  accionHtml,
  clase = 'card',
  preliminar = '',
  estiloContenedor = 'text-align: center; padding: 40px 20px;',
  estiloTitulo = 'font-size: 17px; font-weight: 800; color: var(--ink);',
  estiloMensaje = 'font-size: 13.5px; color: var(--muted); margin: 0 auto 18px; max-width: 440px;',
  estiloPreliminar = ''
}) {
  const claseContenedor = clase ? ` class="${clase}"` : '';

  return `<div${claseContenedor} style="${estiloContenedor}">
  ${preliminar ? `<div style="${estiloPreliminar}">${preliminar}</div>` : ''}
  ${titulo ? `<h3 style="${estiloTitulo}">${titulo}</h3>` : ''}
  ${mensaje ? `<p style="${estiloMensaje}">${mensaje}</p>` : ''}
  ${accionHtml || ''}
</div>`;
}

/**
 * Comprobante en papel: folio, fecha, sello y filas de dato.
 *
 * @param {object} opciones
 * @param {string} opciones.folio
 * @param {string} opciones.fecha
 * @param {string[]} opciones.filas    Filas ya construidas con filaTicket.
 * @param {string} [opciones.sello]    Texto del sello.
 * @param {string} [opciones.badge]    Etiqueta de estado del encabezado.
 * @param {string} [opciones.badgeClase]
 */
export function ticket({ folio, fecha, filas, sello, badge, badgeClase = 'badge-success' }) {
  return `<div class="ticket-receipt" style="margin-bottom: 0;">
  <div class="ticket-header">
    <div>
      <div class="ticket-folio">${folio}</div>
      <div class="ticket-date">${fecha}</div>
    </div>
    ${
      badge
        ? `<span class="badge ${badgeClase}">${badge}</span>`
        : `<div class="glyph-seal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>
          <span>${sello}</span>
        </div>`
    }
  </div>
${filas.join('\n')}
</div>`;
}

/**
 * Fila de dato de un comprobante.
 * @param {string} etiqueta
 * @param {string} valor   Ya con su marcado.
 */
export function filaTicket(etiqueta, valor) {
  return `<div class="ticket-mono-row">
  <span class="label">${etiqueta}</span>
  <span class="value">${valor}</span>
</div>`;
}
