/**
 * CooperaLote - Pantallas del Productor Apícola
 * P01: Mi Resumen (Dashboard de Productor con Número Héroe y Glifos)
 * P02: Mi Producción (Formulario Táctil de Nueva Cosecha y Floraciones)
 * P03: Mis Entregas (Línea de Vida Física del Folio)
 * P04: Archivo de Comprobantes (Tickets Oficiales y Certificados de Laboratorio)
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};
  CooperaLote.SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS || {};

  const getStore = () => CooperaLote.getStore();
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const ICONS = CooperaLote.ICONS;

CooperaLote.SCREEN_RENDERERS['P01'] = function (variant) {
      const store = getStore();
      const p = store.productor;

      if (variant === 'vacio' || (p.cosechas.length === 0 && p.disponibleKg === 0 && p.entregas.length === 0)) {
        return `
          <div class="card p01-card-watermark" style="text-align: center; padding: 48px 24px; max-width: 580px; margin: 24px auto;">
            <div style="width: 72px; height: 72px; border-radius: 50%; background: #E9F2EB; display: flex; align-items: center; justify-content: center; margin: 0 auto 18px; color: #163C35;">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22v-9"/>
                <path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"/>
              </svg>
            </div>
            <h2 style="font-size: 24px; font-weight: 800; color: #163C35; margin: 0 0 8px 0;">
              Todavía no registras producción.
            </h2>
            <p style="color: #52635D; font-size: 14.5px; margin: 0 auto 24px; max-width: 440px; line-height: 1.5;">
              Registra tu primera producción para llevar el control de lo que produces y planificar tus entregas.
            </p>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('P02');" style="display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 24px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Registrar producción</span>
            </button>
          </div>
        `;
      }

      // Cálculos para la barra segmentada física
      const totalKilos = (p.disponibleKg + p.enRevisionKg + p.enAclaracionKg + p.recibidaKg) || 1;
      const pctDisponible = Math.max(0, (p.disponibleKg / totalKilos) * 100);
      const pctRevision = Math.max(0, (p.enRevisionKg / totalKilos) * 100);
      const pctAclaracion = Math.max(0, (p.enAclaracionKg / totalKilos) * 100);
      const pctRecibido = Math.max(0, (p.recibidaKg / totalKilos) * 100);

      // Determinación viva de "Tu siguiente paso" (Patrón P5)
      let nextStepHtml = '';
      if (p.enAclaracionKg > 0) {
        nextStepHtml = `
          <div class="next-step-card urgent" style="margin-bottom: 0;">
            <div style="flex: 1;">
              <span class="next-step-tag">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Atención requerida
              </span>
              <h3 class="next-step-title" style="font-size: 16px;">Hay ${p.enAclaracionKg.toFixed(2)} kg en aclaración</h3>
              <p class="next-step-desc" style="font-size: 12.5px;">Báscula registró diferencia con Don Donaciano. Tus kilos están protegidos en conciliación.</p>
            </div>
            <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('P03');" style="white-space: nowrap; margin-top: 10px; border-color: var(--tierra-border); color: var(--tierra-roja);">
              Revisar aclaración
            </button>
          </div>
        `;
      } else if (p.enRevisionKg > 0) {
        nextStepHtml = `
          <div class="next-step-card" style="margin-bottom: 0;">
            <div style="flex: 1;">
              <span class="next-step-tag">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                En camino
              </span>
              <h3 class="next-step-title" style="font-size: 16px;">Remisión en turno de báscula</h3>
              <p class="next-step-desc" style="font-size: 12.5px;">${p.enRevisionKg.toFixed(2)} kg esperando certificación física en centro de acopio receptor.</p>
            </div>
            <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('P03');" style="white-space: nowrap; margin-top: 10px;">
              Ver seguimiento
            </button>
          </div>
        `;
      } else if (p.disponibleKg > 0) {
        nextStepHtml = `
          <div class="next-step-card" style="margin-bottom: 0;">
            <div style="flex: 1;">
              <span class="next-step-tag">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Tu siguiente paso
              </span>
              <h3 class="next-step-title" style="font-size: 16px;">Tienes ${p.disponibleKg.toFixed(2)} kg listos</h3>
              <p class="next-step-desc" style="font-size: 12.5px;">Miel en inventario lista para remitir al centro de acopio de tu cooperativa.</p>
            </div>
            <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('P03');" style="white-space: nowrap; margin-top: 10px;">
              Preparar entrega
            </button>
          </div>
        `;
      } else {
        nextStepHtml = `
          <div class="next-step-card" style="margin-bottom: 0;">
            <div style="flex: 1;">
              <span class="next-step-tag">Tu siguiente paso</span>
              <h3 class="next-step-title" style="font-size: 16px;">Toda tu miel está acreditada</h3>
              <p class="next-step-desc" style="font-size: 12.5px;">¿Hiciste una nueva cosecha en colmena? Regístrala aquí para certificarla.</p>
            </div>
            <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('P02');" style="white-space: nowrap; margin-top: 10px;">
              Declarar cosecha
            </button>
          </div>
        `;
      }

      // Último ticket oficial
      const ultimoTicket = p.entregas[0] || null;

      return `
        <div>
          <!-- Cabecera Apícola con Saludo y Ubicación -->
          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; flex-wrap: wrap; gap: 14px;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <span class="space-row-tag">Temporada de cosecha 2026 activa</span>
                <span style="font-size: 12px; color: var(--muted);">· Registros apícolas actualizados</span>
              </div>
              <h2 style="font-family: var(--font-display); font-size: 26px; font-weight: 800; color: var(--jade-selva); margin: 0;">
                Buenos días, ${escapeHtml(p.nombre)}
              </h2>
            </div>

            <!-- Botones de Acción y Guía Rápida para el Apicultor -->
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <button type="button" class="btn-guide-trigger" onclick="window.CooperaLote.openApicolaGuideModal('productor');" title="Abrir guía paso a paso del apicultor">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                <span>¿Cómo funciona? Guía</span>
              </button>

              <div class="drop-container" id="p01ActionDropContainer">
                <button type="button" class="drop-trigger-btn btn-outline" onclick="window.CooperaLote.toggleP01ActionDrop();">
                  <span>+ Nueva Cosecha</span>
                  <svg class="drop-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="drop-menu-panel" id="p01ActionDropMenu">
                  <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('P02'); window.CooperaLote.toggleP01ActionDrop(false);">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22v-9"/><path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"/></svg>
                    <span>Registrar cosecha en apiario</span>
                  </button>
                  <button type="button" class="drop-menu-item" onclick="window.CooperaLote.navigateTo('P03'); window.CooperaLote.toggleP01ActionDrop(false);">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                    <span>Preparar entrega a báscula</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- BARAJA DE 3 ACCIONES GUIADAS PASO A PASO PARA EL APICULTOR -->
          <div class="guided-actions-deck">
            <!-- Tarjeta 1: Cosecha en apiario -->
            <div class="guided-action-card">
              <div>
                <span class="guided-card-badge badge-step-1">Paso 1 · En tu colmena</span>
                <h3 class="guided-card-title">¿Cosechaste miel hoy?</h3>
                <p class="guided-card-desc">
                  Anota los kilos extraídos de tus bastidores. Se guardan en tu teléfono aunque no tengas señal celular en el monte.
                </p>
              </div>
              <button type="button" class="guided-card-btn guided-btn-primary" onclick="window.CooperaLote.navigateTo('P02');">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                <span>Anotar mi cosecha</span>
              </button>
            </div>

            <!-- Tarjeta 2: Entrega a báscula -->
            <div class="guided-action-card">
              <div>
                <span class="guided-card-badge badge-step-2">Paso 2 · Llevar al acopio</span>
                <h3 class="guided-card-title">¿Vas a entregar miel?</h3>
                <p class="guided-card-desc">
                  Tienes <strong>${p.disponibleKg.toFixed(2)} kg</strong> disponibles. Prepara tu nota de entrega foliada antes de salir al camino.
                </p>
              </div>
              <button type="button" class="guided-card-btn guided-btn-amber" onclick="window.CooperaLote.navigateTo('P03');">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                <span>Preparar mi entrega</span>
              </button>
            </div>

            <!-- Tarjeta 3: Comprobantes de báscula -->
            <div class="guided-action-card">
              <div>
                <span class="guided-card-badge badge-step-3">Paso 3 · Comprobantes</span>
                <h3 class="guided-card-title">Mis notas y tickets</h3>
                <p class="guided-card-desc">
                  Consulta tus tickets sellados en báscula por Don Donaciano, tus análisis de humedad y los kilos acreditados.
                </p>
              </div>
              <button type="button" class="guided-card-btn guided-btn-secondary" onclick="window.CooperaLote.navigateTo('P04');">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                <span>Ver mis comprobantes</span>
              </button>
            </div>
          </div>

          <!-- CUADRÍCULA APÍCOLA ORDENADA (Sin vacíos ni fondos hospitalarios) -->
          <div class="apicola-dashboard-grid">
            
            <!-- Columna Principal (68%) -->
            <div class="apicola-col-main">
              
              <!-- P1. NÚMERO HÉROE VIVO & ESTADO FÍSICO -->
              <div class="hero-metric-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                  <div class="hero-voice-subtitle" style="margin-bottom: 0;">Miel disponible en apiario</div>
                  <span class="space-row-tag-amber" style="font-family: var(--font-mono); font-size: 11px;">
                    ${pctDisponible.toFixed(0)}% del total
                  </span>
                </div>

                <div class="hero-metric-display">
                  <span class="hero-big-number">${p.disponibleKg.toFixed(2)}</span>
                  <span class="hero-unit">kg netos</span>
                </div>

                <p class="hero-context-line">
                  Miel cosechada en colmenas Langstroth en el Apiario Principal, deshidratada en panal y lista para ser remitida a la báscula de acopio.
                </p>

                <!-- Barra Segmentada Física -->
                <div class="segment-bar-wrapper">
                  <div class="segment-bar" title="Distribución física de tu miel">
                    <div class="segment-fill segment-disponible" style="width: ${pctDisponible}%;" title="Disponible en apiario: ${p.disponibleKg.toFixed(2)} kg"></div>
                    <div class="segment-fill segment-revision" style="width: ${pctRevision}%;" title="En turno báscula: ${p.enRevisionKg.toFixed(2)} kg"></div>
                    <div class="segment-fill segment-aclaracion" style="width: ${pctAclaracion}%;" title="En aclaración: ${p.enAclaracionKg.toFixed(2)} kg"></div>
                    <div class="segment-fill segment-recibido" style="width: ${pctRecibido}%;" title="Acreditado en bodega: ${p.recibidaKg.toFixed(2)} kg"></div>
                  </div>

                  <div class="segment-legend">
                    <div class="segment-legend-item">
                      <span class="segment-dot dot-disponible"></span>
                      <span>Disponible:</span>
                      <span class="segment-legend-val">${p.disponibleKg.toFixed(2)} kg</span>
                    </div>
                    <div class="segment-legend-item">
                      <span class="segment-dot dot-revision"></span>
                      <span>En turno báscula:</span>
                      <span class="segment-legend-val">${p.enRevisionKg.toFixed(2)} kg</span>
                    </div>
                    ${p.enAclaracionKg > 0 ? `
                      <div class="segment-legend-item" style="color: var(--tierra-roja);">
                        <span class="segment-dot dot-aclaracion"></span>
                        <span>En aclaración:</span>
                        <span class="segment-legend-val">${p.enAclaracionKg.toFixed(2)} kg</span>
                      </div>
                    ` : ''}
                    <div class="segment-legend-item">
                      <span class="segment-dot dot-recibido"></span>
                      <span>Acreditado en bodega:</span>
                      <span class="segment-legend-val">${p.recibidaKg.toFixed(2)} kg</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- CONTENEDOR DE HISTORIAL Y COSECHAS RECIENTES CON BOTÓN DROP -->
              <div class="card p01-card-watermark" style="margin-bottom: 0;">
                <div class="card-header" style="flex-wrap: wrap; gap: 10px;">
                  <div>
                    <h3 class="card-title" style="font-family: var(--font-display); font-size: 18px;">Historial de cosechas y remisiones</h3>
                    <p style="font-size: 13px; color: var(--muted); margin: 2px 0 0 0;">Registros certificados por colmena y por báscula</p>
                  </div>

                  <!-- Botón Dropdown de Filtro de Floración -->
                  <div class="drop-container" id="filterFlorDropContainer">
                    <button type="button" class="drop-trigger-btn btn-outline" style="padding: 6px 12px; font-size: 12.5px;" onclick="window.CooperaLote.toggleFilterDrop();">
                      <span id="currentFilterLabel">Floración: Todas</span>
                      <svg class="drop-chevron" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <div class="drop-menu-panel" id="filterFlorDropMenu" style="min-width: 200px;">
                      <button type="button" class="drop-menu-item" onclick="window.CooperaLote.applyFlorFilter('todas');">Todas las floraciones</button>
                      <button type="button" class="drop-menu-item" onclick="window.CooperaLote.applyFlorFilter('tajonal');">Flor de Tajonal</button>
                      <button type="button" class="drop-menu-item" onclick="window.CooperaLote.applyFlorFilter('dzidzilche');">Dzidzilché Monofloral</button>
                      <button type="button" class="drop-menu-item" onclick="window.CooperaLote.applyFlorFilter('enredadera');">Enredaderas de Monte</button>
                    </div>
                  </div>
                </div>

                <div class="table-container">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Folio</th>
                        <th>Tipo</th>
                        <th>Fecha</th>
                        <th>Kilos netos</th>
                        <th>Ubicación / Destino</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody id="p01TableBody">
                      ${p.entregas.map(ent => `
                        <tr>
                          <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${escapeHtml(ent.id)}</strong></td>
                          <td>Remisión a cooperativa</td>
                          <td>${escapeHtml(ent.fecha)}</td>
                          <td><strong style="font-family: var(--font-mono); color: var(--jade-selva);">${(ent.kgBascula || ent.kgDeclarados || ent.kg || 0).toFixed(2)} kg</strong></td>
                          <td>${escapeHtml(ent.destino)}</td>
                          <td>
                            <span class="${ent.estado === 'Recibida completa' ? 'p01-badge-success' : ent.estado === 'Recibida con diferencia' ? 'badge badge-warning' : 'badge badge-warning'}" style="font-family: var(--font-mono); font-size: 11.5px;">
                              ${escapeHtml(ent.estado)}
                            </span>
                          </td>
                        </tr>
                      `).join('')}
                      ${p.cosechas.map(cos => `
                        <tr>
                          <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${escapeHtml(cos.id)}</strong></td>
                          <td>Cosecha en colmena</td>
                          <td>${escapeHtml(cos.fecha)}</td>
                          <td><strong style="font-family: var(--font-mono); color: var(--miel-viva);">${cos.kg.toFixed(2)} kg</strong></td>
                          <td>${escapeHtml(cos.apiario)}</td>
                          <td><span class="space-row-tag" style="font-family: var(--font-mono); font-size: 11.5px;">${escapeHtml(cos.estado)}</span></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Columna Lateral (32%) -->
            <div class="apicola-col-side">
              
              <!-- P5. Tu siguiente paso -->
              ${nextStepHtml}

              <!-- Contexto de Espacio del Productor (Fiel a sistema.md §2 y §6 P01) -->
              <div class="apiario-card-widget">
                <div class="apiario-card-header">
                  <div>
                    <h4 class="apiario-name">Mi producción · ${escapeHtml(p.nombre)}</h4>
                    <span class="apiario-location">Procedencia general: ${escapeHtml(p.procedencia || 'Othón P. Blanco')}</span>
                  </div>
                  <span class="space-row-tag">${escapeHtml(p.id || 'PR-001')}</span>
                </div>

                <div class="apiario-specs-grid">
                  <div class="apiario-spec-box">
                    <div class="apiario-spec-label">Disponible propio</div>
                    <div class="apiario-spec-val" style="color: #163C35;">${p.disponibleKg.toFixed(2)} kg</div>
                    <div style="font-size: 10.5px; color: var(--muted); margin-top: 2px;">En espacio propio</div>
                  </div>

                  <div class="apiario-spec-box">
                    <div class="apiario-spec-label">En revisión</div>
                    <div class="apiario-spec-val" style="font-size: 13.5px; color: #694500;">${p.enRevisionKg.toFixed(2)} kg</div>
                    <div style="font-size: 10.5px; color: var(--muted); margin-top: 2px;">Entregas remitidas</div>
                  </div>

                  <div class="apiario-spec-box">
                    <div class="apiario-spec-label">Recibida</div>
                    <div class="apiario-spec-val" style="font-size: 13.5px; color: #163C35;">${p.recibidaKg.toFixed(2)} kg</div>
                    <div style="font-size: 10.5px; color: var(--muted); margin-top: 2px;">Confirmada por organización</div>
                  </div>

                  <div class="apiario-spec-box">
                    <div class="apiario-spec-label">Modalidad</div>
                    <div class="apiario-spec-val" style="font-size: 12.5px; color: var(--jade-selva);">${p.modalidad === 'independiente' ? 'Independiente' : 'Integrante'}</div>
                    <div style="font-size: 10.5px; color: var(--muted); margin-top: 2px;">Registros propios separados</div>
                  </div>
                </div>
              </div>

              <!-- P4. Último Comprobante con Sello Glifo -->
              ${ultimoTicket ? `
                <div class="ticket-receipt" style="margin-bottom: 0;">
                  <div class="ticket-header">
                    <div>
                      <div class="ticket-folio">${escapeHtml(ultimoTicket.id)}</div>
                      <div class="ticket-date">${escapeHtml(ultimoTicket.fecha)} · ${escapeHtml(ultimoTicket.destino)}</div>
                    </div>
                    <div class="glyph-seal ${ultimoTicket.estado === 'Recibida con diferencia' ? 'seal-amber' : ''}">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                        <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                        <circle cx="12" cy="12.5" r="2.5"/>
                      </svg>
                      <span>${ultimoTicket.estado === 'Recibida completa' ? 'Báscula OK' : ultimoTicket.estado === 'Recibida con diferencia' ? 'Aclaración' : 'En camino'}</span>
                    </div>
                  </div>

                  <div class="ticket-mono-row">
                    <span class="label">Kilos remitidos:</span>
                    <span class="value">${(ultimoTicket.kgDeclarados || ultimoTicket.kg || 0).toFixed(2)} kg</span>
                  </div>
                  <div class="ticket-mono-row">
                    <span class="label">Báscula Torrey:</span>
                    <span class="value" style="color: ${ultimoTicket.kgBascula ? 'var(--jade-selva)' : 'var(--muted-light)'};">
                      ${ultimoTicket.kgBascula ? ultimoTicket.kgBascula.toFixed(2) + ' kg' : 'En turno de pesaje'}
                    </span>
                  </div>
                  <div class="ticket-mono-row" style="border-top: 1px dashed var(--cera-border); margin-top: 6px; padding-top: 8px;">
                    <span class="label">Estado de remisión:</span>
                    <span class="value" style="font-size: 12px; color: ${ultimoTicket.estado === 'Recibida completa' ? 'var(--jade-selva)' : ultimoTicket.estado === 'Recibida con diferencia' ? 'var(--tierra-roja)' : 'var(--cielo-chenes)'};">
                      ${escapeHtml(ultimoTicket.estado)}
                    </span>
                  </div>
                </div>
              ` : ''}

            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['P02'] = function (variant) {
      const store = getStore();
      const isError = variant === 'conflicto' || variant === 'error';
      const defaultKg = isError ? '-10.00' : '50.00';

      return `
        <div>
          <!-- Cabecera de Página "El camino de la miel" -->
          <div class="cockpit-box">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
              <div>
                <h2 class="cockpit-title" style="font-family: var(--font-display); font-size: 22px;">Cosechas y producción en colmenas</h2>
                <p class="cockpit-subtitle">Registra la miel recolectada en campo. Se guarda en este teléfono aunque no haya señal.</p>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button type="button" class="btn-guide-trigger" onclick="window.CooperaLote.openApicolaGuideModal('productor');">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <span>Guía paso a paso</span>
                </button>
                <span class="space-row-tag-amber">
                  <span class="tag-dot"></span>
                  <span>Disponible: ${store.productor.disponibleKg.toFixed(2)} kg</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Barra de Pasos Guiados para la Cosecha -->
          <div class="wizard-steps-bar">
            <div class="wizard-step-item active">
              <div class="wizard-step-num">1</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 1</span>
                <span class="wizard-step-title">¿Cuántos kilos sacaste?</span>
              </div>
            </div>
            <div class="wizard-step-arrow">→</div>
            <div class="wizard-step-item">
              <div class="wizard-step-num">2</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 2</span>
                <span class="wizard-step-title">Apiario y Floración</span>
              </div>
            </div>
            <div class="wizard-step-arrow">→</div>
            <div class="wizard-step-item">
              <div class="wizard-step-num">3</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 3</span>
                <span class="wizard-step-title">Sellar Comprobante</span>
              </div>
            </div>
          </div>

          <!-- Formulario Conversacional Reactivo -->
          <div class="card p01-card-watermark" style="margin-bottom: 24px; border: 1.5px solid var(--line);">
            <div class="card-header">
              <div>
                <h3 class="card-title" style="font-family: var(--font-display); font-size: 18px;">Declarar nueva cosecha</h3>
                <p style="font-size: 13px; color: var(--muted); margin: 2px 0 0 0;">Usamos los datos de tu última cosecha como referencia</p>
              </div>
              <span class="space-row-tag">Protegido localmente</span>
            </div>

            ${isError ? `
              <div class="diff-alert-box">
                ${ICONS.alert}
                <div>
                  <h4>Cantidad no válida</h4>
                  <p>La cantidad ingresada (${defaultKg} kg) debe ser un número positivo mayor a 0 kg. Ajusta los kilos para sellar el ticket.</p>
                </div>
              </div>
            ` : ''}

            <form onsubmit="event.preventDefault(); window.CooperaLote.submitNuevaCosecha(this);" style="padding: 10px 0;">
              
              <!-- P7. Stepper de Kilos Pensado para Guantes -->
              <div class="form-group" style="margin-bottom: 24px;">
                <label class="form-label" style="font-size: 15px; font-weight: 750; color: var(--jade-selva);">
                  ¿Cuántos kilos sacaste hoy? <span class="req">*</span>
                </label>
                <div class="kilos-stepper">
                  <button type="button" class="stepper-btn" onclick="window.CooperaLote.adjustStepper('inputCosechaKg', -5);" title="Restar 5 kg">−</button>
                  <input type="number" id="inputCosechaKg" name="kg" class="stepper-input" value="${defaultKg}" step="0.5" min="0.1" required>
                  <button type="button" class="stepper-btn" onclick="window.CooperaLote.adjustStepper('inputCosechaKg', 5);" title="Sumar 5 kg">+</button>
                </div>
                <div class="stepper-presets">
                  <span style="font-size: 12px; color: var(--muted); align-self: center;">Atajos rápidos:</span>
                  <button type="button" class="preset-chip" onclick="window.CooperaLote.setStepperVal('inputCosechaKg', 25);">+25 kg</button>
                  <button type="button" class="preset-chip" onclick="window.CooperaLote.setStepperVal('inputCosechaKg', 50);">+50 kg</button>
                  <button type="button" class="preset-chip" onclick="window.CooperaLote.setStepperVal('inputCosechaKg', 100);">+100 kg</button>
                  <button type="button" class="preset-chip" onclick="window.CooperaLote.setStepperVal('inputCosechaKg', 200);">+200 kg (1 tambor)</button>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px;">
                <div class="form-group">
                  <label class="form-label" for="cosechaFecha">Fecha <span class="req">*</span></label>
                  <input type="text" id="cosechaFecha" name="fecha" class="form-control" value="05 nov 2026" required>
                </div>

                <div class="form-group">
                  <label class="form-label" for="cosechaTipo">Producto <span class="req">*</span></label>
                  <select id="cosechaTipo" name="tipo" class="form-control" required>
                    <option value="Miel de abeja" selected>Miel de abeja</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label" for="cosechaApiario">Procedencia general <span class="req">*</span></label>
                  <select id="cosechaApiario" name="apiario" class="form-control" required>
                    <option value="Othón P. Blanco" ${store.productor.procedencia === 'Othón P. Blanco' ? 'selected' : ''}>Othón P. Blanco</option>
                    <option value="Bacalar" ${store.productor.procedencia === 'Bacalar' ? 'selected' : ''}>Bacalar</option>
                    <option value="Felipe Carrillo Puerto" ${store.productor.procedencia === 'Felipe Carrillo Puerto' ? 'selected' : ''}>Felipe Carrillo Puerto</option>
                    <option value="José María Morelos" ${store.productor.procedencia === 'José María Morelos' ? 'selected' : ''}>José María Morelos</option>
                  </select>
                  <div class="form-hint">Municipio de procedencia declarada (README.md §5.4)</div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="cosechaNotas">Evidencia o notas (opcional)</label>
                  <input type="text" id="cosechaNotas" name="notas" class="form-control" placeholder="Observaciones o referencia de archivo (JPG, PNG o PDF)">
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 12px; margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--line); flex-wrap: wrap;">
                <button class="btn-secondary" type="button" onclick="window.CooperaLote.guardarBorradorOffline('Producción propia', (document.getElementById('inputCosechaKg')?.value || '50') + ' kg de Miel de abeja', { action: 'produccion', kg: document.getElementById('inputCosechaKg')?.value, fecha: document.getElementById('cosechaFecha')?.value, tipo: 'Miel de abeja', procedencia: document.getElementById('cosechaApiario')?.value });">
                  Guardar borrador
                </button>
                <button class="btn-primary" type="submit" style="display: inline-flex; align-items: center; gap: 8px;">
                  <span>Revisar y confirmar producción</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Historial de Cosechas en Apiario -->
          <div class="card p01-card-watermark">
            <div class="card-header">
              <h3 class="card-title" style="font-family: var(--font-display); font-size: 18px;">Cosechas selladas en tus colmenas</h3>
              <span class="space-row-tag">${store.productor.cosechas.length} registro(s)</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Tipo de floración</th>
                    <th>Cantidad</th>
                    <th>Humedad</th>
                    <th>Ubicación</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  ${store.productor.cosechas.map(c => `
                    <tr>
                      <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${escapeHtml(c.id)}</strong></td>
                      <td>${escapeHtml(c.fecha)}</td>
                      <td>${escapeHtml(c.tipo)}</td>
                      <td><strong style="font-family: var(--font-mono); color: var(--miel-viva);">${c.kg.toFixed(2)} kg</strong></td>
                      <td>${c.humedad}%</td>
                      <td>${escapeHtml(c.apiario)}</td>
                      <td><span class="space-row-tag">${escapeHtml(c.estado)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['P03'] = function (variant) {
      const store = getStore();
      const isDiff = variant === 'conflicto' || variant === 'diferencia';

      return `
        <div>
          <!-- Cabecera de Página "El camino de la miel" -->
          <div class="cockpit-box">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
              <div>
                <h2 class="cockpit-title" style="font-family: var(--font-display); font-size: 22px;">Mis entregas y remisiones a báscula</h2>
                <p class="cockpit-subtitle">Sigue el recorrido físico de tu miel desde tu apiario hasta el tanque de la cooperativa.</p>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button type="button" class="btn-guide-trigger" onclick="window.CooperaLote.openApicolaGuideModal('productor');">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <span>Guía de entrega</span>
                </button>
                <span class="space-row-tag-amber">
                  <span class="tag-dot"></span>
                  <span>Disponible: ${store.productor.disponibleKg.toFixed(2)} kg</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Barra de Pasos Guiados para la Entrega a Báscula -->
          <div class="wizard-steps-bar">
            <div class="wizard-step-item completed">
              <div class="wizard-step-num">✓</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 1</span>
                <span class="wizard-step-title">Miel en tu colmena</span>
              </div>
            </div>
            <div class="wizard-step-arrow">→</div>
            <div class="wizard-step-item active">
              <div class="wizard-step-num">2</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 2</span>
                <span class="wizard-step-title">Preparar nota y viaje</span>
              </div>
            </div>
            <div class="wizard-step-arrow">→</div>
            <div class="wizard-step-item">
              <div class="wizard-step-num">3</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 3</span>
                <span class="wizard-step-title">Pesar en rampa de acopio</span>
              </div>
            </div>
          </div>

          ${isDiff || store.productor.enAclaracionKg > 0 ? `
            <div class="diff-alert-box">
              ${ICONS.alert}
              <div style="flex: 1;">
                <h4>Atención: Entrega con diferencia en báscula (${store.productor.enAclaracionKg.toFixed(2)} kg en aclaración)</h4>
                <p>En el pesaje físico en báscula se detectó una diferencia con lo declarado. Los kilos están protegidos en estado de aclaración conjunta con Don Donaciano; nadie pierde kilos sin conciliación.</p>
              </div>
            </div>
          ` : ''}

          <!-- Formulario de Preparar Entrega Conversacional -->
          <div class="card p01-card-watermark" style="margin-bottom: 24px; border: 1.5px solid var(--line);">
            <div class="card-header">
              <div>
                <h3 class="card-title" style="font-family: var(--font-display); font-size: 18px;">Preparar nueva remisión</h3>
                <p style="font-size: 13px; color: var(--muted); margin: 2px 0 0 0;">Genera tu comprobante para llevar tus tambores al centro de acopio</p>
              </div>
              <span class="space-row-tag">Acreditación directa</span>
            </div>

            ${store.productor.disponibleKg <= 0 ? `
              <div class="notice-box notice-warning" style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
                <div>
                  <strong>No tienes kilogramos disponibles en tu apiario (0.00 kg)</strong>
                  <p style="margin: 2px 0 0 0; font-size: 13px;">Para poder enviar miel a la báscula de la cooperativa, primero registra tu cosecha en colmenas.</p>
                </div>
                <button type="button" class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('P02');">
                  Ir a Paso 1: Anotar cosecha →
                </button>
              </div>
            ` : ''}

            <form onsubmit="event.preventDefault(); window.CooperaLote.submitNuevaEntrega(this);" style="padding: 10px 0;">
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px;">
                <div class="form-group">
                  <label class="form-label" for="entregaDestino">¿A qué cooperativa entregas? <span class="req">*</span></label>
                  <select id="entregaDestino" name="destino" class="form-control" required>
                    <option selected>${escapeHtml(store.organizacion.nombre || 'Cooperativa Apícola del Mayab')}</option>
                    <option>Cooperativa Apícola Peninsular R.L.</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label" for="inputEntregaKg">¿Cuántos kilos vas a remitir? <span class="req">*</span></label>
                  <input type="number" id="inputEntregaKg" name="kg" class="form-control" value="${Math.min(50, store.productor.disponibleKg).toFixed(2)}" max="${store.productor.disponibleKg}" step="0.5" min="0.1" style="font-family: var(--font-mono); font-size: 18px; font-weight: 800; color: var(--jade-selva);" required>
                  <div class="form-hint">Máximo disponible en apiario: ${store.productor.disponibleKg.toFixed(2)} kg</div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="entregaVehiculo">Vehículo / Transporte</label>
                  <input type="text" id="entregaVehiculo" name="vehiculo" class="form-control" value="Camioneta particular · Placas YR-4821">
                </div>

                <div class="form-group">
                  <label class="form-label" for="entregaNotas">Observaciones de tambor</label>
                  <input type="text" id="entregaNotas" name="notas" class="form-control" value="Tambores sellados con precinto de apiario">
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 12px; margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--line);">
                <button class="btn-secondary" type="button" onclick="window.CooperaLote.navigateTo('P01');">Cancelar</button>
                <button class="btn-primary" type="submit" ${store.productor.disponibleKg <= 0 ? 'disabled' : ''} style="display: inline-flex; align-items: center; gap: 8px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  <span>Generar remisión de entrega</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Historial de Entregas con Línea de Vida Física -->
          <div class="card p01-card-watermark">
            <div class="card-header">
              <div>
                <h3 class="card-title" style="font-family: var(--font-display); font-size: 18px;">Línea de vida de mis entregas</h3>
                <p style="font-size: 13px; color: var(--muted); margin: 2px 0 0 0;">Cada folio recorre 4 paradas físicas transparentes</p>
              </div>
              <span class="space-row-tag">${store.productor.entregas.length} remisión(es)</span>
            </div>
            
            ${store.productor.entregas.length === 0 ? `
              <div style="text-align: center; padding: 32px 20px; color: var(--muted);">
                <p style="margin: 0; font-size: 14px;">Aún no has generado remisiones hacia el centro de acopio. Cuando envíes tu primera entrega arriba, aquí verás su avance en las 4 paradas físicas.</p>
              </div>
            ` : store.productor.entregas.map(ent => {
              const isReceived = ent.estado === 'Recibida completa' || ent.estado === 'Recibida con diferencia';
              const hasDiff = ent.diferenciaKg && ent.diferenciaKg > 0;
              
              return `
                <div style="margin-bottom: 22px; padding: 22px; border: 1.5px solid var(--line); border-radius: var(--radius-lg); background: var(--surface);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                      <span class="view-code-tag" style="font-family: var(--font-mono); font-size: 13px;">${escapeHtml(ent.id)}</span>
                      <strong style="font-size: 16px; color: var(--jade-selva);">${escapeHtml(ent.destino)}</strong>
                    </div>
                    <span class="${isReceived && !hasDiff ? 'p01-badge-success' : hasDiff ? 'badge badge-warning' : 'badge badge-warning'}" style="font-family: var(--font-mono);">
                      ${escapeHtml(ent.estado)}
                    </span>
                  </div>

                  <!-- P2. Línea de Vida de 4 Paradas -->
                  <div class="folio-timeline">
                    <!-- Parada 1: Cosechada y preparada -->
                    <div class="timeline-step completed">
                      <div class="timeline-step-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      <div class="timeline-step-name">1. Preparada</div>
                      <div class="timeline-step-sub">${(ent.kgDeclarados || ent.kg || 0).toFixed(2)} kg</div>
                      <div style="font-size: 10.5px; color: var(--muted-light);">${escapeHtml(ent.fecha)}</div>
                    </div>

                    <!-- Parada 2: En camino -->
                    <div class="timeline-step ${isReceived ? 'completed' : 'active'}">
                      <div class="timeline-step-icon">
                        ${isReceived ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'}
                      </div>
                      <div class="timeline-step-name">2. En camino</div>
                      <div class="timeline-step-sub">Transporte</div>
                      <div style="font-size: 10.5px; color: var(--muted-light);">Camioneta YR-4821</div>
                    </div>

                    <!-- Parada 3: Báscula Torrey -->
                    <div class="timeline-step ${isReceived ? 'completed' : ''}">
                      <div class="timeline-step-icon">
                        ${isReceived ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="3" x2="12" y2="21"/><path d="M5 8h14"/></svg>'}
                      </div>
                      <div class="timeline-step-name">3. Báscula</div>
                      <div class="timeline-step-sub">${ent.kgBascula ? ent.kgBascula.toFixed(2) + ' kg' : 'En cola'}</div>
                      <div style="font-size: 10.5px; color: var(--muted-light);">Báscula Torrey #02</div>
                    </div>

                    <!-- Parada 4: Acreditada -->
                    <div class="timeline-step ${isReceived && !hasDiff ? 'completed' : isReceived && hasDiff ? 'active' : ''}">
                      <div class="timeline-step-icon">
                        ${isReceived && !hasDiff ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>' : hasDiff ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>'}
                      </div>
                      <div class="timeline-step-name">4. Acreditada</div>
                      <div class="timeline-step-sub">${isReceived ? (ent.kgBascula || ent.kg).toFixed(2) + ' kg' : 'Pendiente'}</div>
                      <div style="font-size: 10.5px; color: var(--muted-light);">${hasDiff ? 'Con aclaración' : 'Bodega Mayab'}</div>
                    </div>

                    ${hasDiff ? `
                      <div class="timeline-branch-alert">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        <div>
                          <strong>Bifurcación en báscula:</strong> Se pesaron ${ent.kgBascula.toFixed(2)} kg frente a ${ent.kgDeclarados.toFixed(2)} kg declarados (${ent.diferenciaKg.toFixed(2)} kg en aclaración con Don Donaciano). Los kilos no se descartan, se auditan.
                        </div>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['P04'] = function () {
      const store = getStore();
      const entregas = store.productor.entregas || [];

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Mis Documentos y Evidencias de Producción</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Comprobantes oficiales de pesaje en báscula, análisis de laboratorio y certificados de origen.</p>
          </div>

          <div class="card p01-card-watermark" style="margin-bottom: 24px;">
            <div class="card-header">
              <h3 class="card-title">Comprobantes y recibos de báscula</h3>
              <span class="space-row-tag">${entregas.length} registrado(s)</span>
            </div>
            ${entregas.length === 0 ? `
              <div style="text-align: center; padding: 32px 20px; color: var(--muted);">
                <p style="margin: 0 0 12px 0; font-size: 14px;">Todavía no tienes comprobantes de báscula emitidos. Se generan automáticamente cuando entregas miel a la cooperativa.</p>
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('P03');">Ir a mis entregas →</button>
              </div>
            ` : `
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio / Ticket</th>
                    <th>Tipo de Comprobante</th>
                    <th>Destino</th>
                    <th>Fecha</th>
                    <th>Kilos Acreditados</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  ${entregas.map(ent => `
                    <tr>
                      <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${escapeHtml(ent.ticket || ent.id)}</strong></td>
                      <td>Comprobante oficial de báscula</td>
                      <td>${escapeHtml(ent.destino)}</td>
                      <td>${escapeHtml(ent.fecha)}</td>
                      <td><strong style="font-family: var(--font-mono); color: var(--jade-selva);">${(ent.kgBascula || ent.kgDeclarados || ent.kg || 0).toFixed(2)} kg</strong></td>
                      <td><span class="${ent.estado === 'Recibida completa' ? 'p01-badge-success' : 'badge badge-warning'}">${escapeHtml(ent.estado)}</span></td>
                      <td>
                        <button class="btn-secondary btn-sm" onclick="window.CooperaLote.openViewTicketModal({ folio: '${ent.ticket || ent.id}', fecha: '${ent.fecha}', tipo: 'Entrega en báscula de acopio', kg: ${(ent.kgBascula || ent.kgDeclarados || ent.kg || 0)}, origen: '${escapeHtml(store.productor.apiarioPrincipal)}' });">
                          Ver ticket
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            `}
          </div>

            <!-- Alcance compartido en lotes colectivos (sistema.md §2 y §6 P04) -->
            <div class="card p01-card-watermark">
              <div class="card-header">
                <div>
                  <h3 class="card-title">Mi actividad y aportación en lotes colectivos</h3>
                  <p style="font-size: 12.5px; color: var(--muted); margin: 2px 0 0 0;">En un lote colectivo ves tu aportación y los datos compartidos, no identidades, contactos ni cobros de otros miembros (sistema.md §2).</p>
                </div>
                <span class="badge badge-success">Alcance propio</span>
              </div>
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Lote</th>
                      <th>Producto</th>
                      <th>Entrega vinculada</th>
                      <th>Mi aportación</th>
                      <th>Visibilidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${entregas.filter(e => e.estado === 'Recibida' || e.estado === 'Recibida completa' || e.estado === 'Con diferencia').map(e => `
                      <tr>
                        <td><strong style="font-family: var(--font-mono); color: var(--jade-selva);">LOT-0001</strong></td>
                        <td>Miel de abeja</td>
                        <td><span style="font-family: var(--font-mono);">${escapeHtml(e.id)}</span></td>
                        <td><strong>${(e.kgBascula || e.kgDeclarados || 0).toFixed(2)} kg</strong></td>
                        <td><span class="badge badge-info">Sólo mi aportación (Privado)</span></td>
                      </tr>
                    `).join('') || `
                      <tr>
                        <td colspan="5" style="text-align: center; padding: 20px; color: var(--muted);">Tus aportaciones a lotes aparecerán aquí cuando una organización confirme tu entrega.</td>
                      </tr>
                    `}
                  </tbody>
                </table>
              </div>
            </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
