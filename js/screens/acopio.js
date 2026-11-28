/**
 * CooperaLote - Pantallas de Operación y Acopio (Organización)
 * O01: Resumen de Operación (Métricas y Lotes en Bodega)
 * O02: Padrón de Productores (Directorio Oficial y Fichas Técnicas)
 * O03: Recepción de Entregas en Báscula (Báscula Interactiva con LCD y Comparador)
 * O04: Detalle de Lote y Genealogía (Composición de Apicultores)
 * O05: Inventario Kardex y Movimientos Inmutables
 * O06: Archivo de Evidencias Sanitarias (Comprobantes y Dictámenes Auditables)
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};
  CooperaLote.SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS || {};

  const getStore = () => CooperaLote.getStore();
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const ICONS = CooperaLote.ICONS;

CooperaLote.SCREEN_RENDERERS['O01'] = function (variant) {
      const store = getStore();
      const totalEntradas = store.organizacion.recepcionesHistorial.reduce((sum, r) => sum + (r.kgBascula || 0), 0);
      const totalSalidas = (store.organizacion.salidasHistorial || []).reduce((sum, s) => sum + (s.kg || 0), 0);
      const bodegaKg = store.organizacion.bodegaKg;
      const pendientesCount = store.organizacion.recepcionesPendientes.length;

      return `
        <div>
          <!-- Cabecera Operativa Jade & Oro -->
          <div class="cockpit-box">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
              <div>
                <h2 class="cockpit-title">${escapeHtml(store.organizacion.nombre)}</h2>
                <p class="cockpit-subtitle">Corte al 06/Nov/2026 · Acopio, Lotes e Inventario en ${escapeHtml(store.organizacion.acopioUbicacion)}</p>
              </div>
              <div style="display: flex; gap: 10px;">
                <button class="btn-primary" onclick="window.CooperaLote.navigateTo('O03');" style="background: linear-gradient(135deg, #F5A623 0%, #D97706 100%); color: #1C1304; font-weight: 800; border: none;">
                  Recibir en báscula
                </button>
                <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('O04');" style="background: rgba(255,255,255,0.15); color: #FFFFFF; border-color: rgba(255,255,255,0.25);">
                  Formar lote
                </button>
              </div>
            </div>
          </div>

          <!-- Métricas de Balance Estricto Reactivas -->
          <div class="stats-grid">
            <div class="stat-card" style="border-top: 3px solid #0F3D30;">
              <div class="stat-label">Entradas del periodo</div>
              <div class="stat-value">${totalEntradas.toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">${store.organizacion.recepcionesHistorial.length} entrega(s) pesada(s)</div>
            </div>

            <div class="stat-card" style="border-top: 3px solid #C59B27;">
              <div class="stat-label">Salidas comerciales</div>
              <div class="stat-value">${totalSalidas.toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">${(store.organizacion.salidasHistorial || []).length} despacho(s) registrados</div>
            </div>

            <div class="stat-card" style="border-top: 3px solid #10B981;">
              <div class="stat-label">Existencia física al corte</div>
              <div class="stat-value">${bodegaKg.toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">En tanques de almacenamiento</div>
            </div>

            <div class="stat-card" style="border-top: 3px solid #475569;">
              <div class="stat-label">Disponible para nuevas ventas</div>
              <div class="stat-value">${(bodegaKg - (store.organizacion.comprometidoKg || 0)).toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">0.00 kg comprometidos actualmente</div>
            </div>
          </div>

          <!-- Bandeja de Tareas Operativas Pendientes -->
          <div class="card p01-card-watermark" style="margin-bottom: 24px;">
            <div class="card-header">
              <h3 class="card-title">Tareas pendientes de atención operativa</h3>
              <span class="badge ${pendientesCount > 0 ? 'badge-warning' : 'badge-neutral'}">${pendientesCount + 1} pendientes</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${pendientesCount > 0 ? `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #FEF3C7; border-radius: 10px; border-left: 4px solid #F59E0B;">
                  <div>
                    <div style="font-weight: 800; font-size: 14px; color: #92400E;">Báscula #02: ${pendientesCount} entrega(s) en cola esperando turno</div>
                    <div style="font-size: 12.5px; color: #78350F;">Requiere verificación de peso y lectura de humedad de refractómetro</div>
                  </div>
                  <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('O03');">Revisar pesaje</button>
                </div>
              ` : ''}

              <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #F8FAFC; border-radius: 10px; border-left: 4px solid #0F3D30;">
                <div>
                  <div style="font-weight: 750; font-size: 14px; color: #0F3D30;">Lote LOT-2026-MAYA-001: Subir certificado de laboratorio</div>
                  <div style="font-size: 12.5px; color: #64748B;">Falta adjuntar resultado final de conteo polínico</div>
                </div>
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('O06');">Adjuntar</button>
              </div>
            </div>
          </div>

          <!-- Lotes Activos -->
          <div class="card p01-card-watermark">
            <div class="card-header">
              <h3 class="card-title">Lotes activos en almacén</h3>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('O04');">Ver detalle de lotes</button>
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
                    <td><strong style="color: #0F3D30;">${bodegaKg.toFixed(2)} kg</strong></td>
                    <td><span class="p01-badge-success">Aprobado para venta</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['O02'] = function (variant) {
      const store = getStore();
      const list = store.organizacion.productoresList || [];
      if (variant === 'vacio' || list.length === 0) {
        return `
          <div class="card" style="text-align: center; padding: 48px 24px; max-width: 600px; margin: 30px auto;">
            <div style="margin-bottom: 12px; color: var(--text-muted); display: flex; justify-content: center;">${ICONS.users}</div>
            <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">No hay productores en el padrón</h2>
            <p style="color: var(--muted); font-size: 14px; margin: 8px auto 20px;">
              Agrega a los productores que entregan miel en la cooperativa. Esto les permite certificar sus entregas en báscula.
            </p>
            <button class="btn-primary" onclick="window.CooperaLote.openNewProductorModal();">+ Registrar primer productor</button>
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
            <button class="btn-primary" onclick="window.CooperaLote.openNewProductorModal();">+ Registrar Productor</button>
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
                  ${list.map(prod => `
                    <tr>
                      <td><strong style="font-family: var(--font-mono); color: var(--jade-selva);">${escapeHtml(prod.id)}</strong></td>
                      <td><strong>${escapeHtml(prod.nombre)}</strong></td>
                      <td>${escapeHtml(prod.ubicacion)}</td>
                      <td><strong style="font-family: var(--font-mono);">${prod.aportacionKg.toFixed(2)} kg</strong></td>
                      <td><span class="${prod.estado === 'Cuenta vinculada' ? 'badge badge-success' : 'badge badge-warning'}">${escapeHtml(prod.estado)}</span></td>
                      <td><button class="btn-secondary btn-sm" onclick="window.CooperaLote.openProductorFichaModal('${prod.id}');">Ficha</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['O03'] = function (variant) {
      const store = getStore();
      const isOffline = variant === 'offline' || variant === 'sin-conexion';
      const pendientes = store.organizacion.recepcionesPendientes;

      return `
        <div>
          <!-- Cabecera de Página "El camino de la miel" -->
          <div class="cockpit-box">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
              <div>
                <h2 class="cockpit-title" style="font-family: var(--font-display); font-size: 22px;">Báscula y recepción de miel en centro de acopio</h2>
                <p class="cockpit-subtitle">Pesa, valida refractómetro y certifica los kilogramos que ingresan a bodega.</p>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button type="button" class="btn-guide-trigger" onclick="window.CooperaLote.openApicolaGuideModal('acopio');">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <span>Guía de báscula</span>
                </button>
                <span class="space-row-tag-amber">
                  <span class="tag-dot"></span>
                  <span>Miel en bodega hoy: ${store.organizacion.bodegaKg.toFixed(2)} kg</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Barra de Pasos Guiados para la Báscula de Acopio -->
          <div class="wizard-steps-bar">
            <div class="wizard-step-item active">
              <div class="wizard-step-num">1</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 1</span>
                <span class="wizard-step-title">Pesar tambor (Bruto y Tara)</span>
              </div>
            </div>
            <div class="wizard-step-arrow">→</div>
            <div class="wizard-step-item">
              <div class="wizard-step-num">2</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 2</span>
                <span class="wizard-step-title">Humedad Refractómetro (&le; 19.5%)</span>
              </div>
            </div>
            <div class="wizard-step-arrow">→</div>
            <div class="wizard-step-item">
              <div class="wizard-step-num">3</div>
              <div class="wizard-step-text">
                <span class="wizard-step-label">Paso 3</span>
                <span class="wizard-step-title">Sellar ticket al apicultor</span>
              </div>
            </div>
          </div>

          ${isOffline ? `
            <div class="diff-alert-box">
              ${ICONS.clock}
              <div>
                <h4>Modo sin conexión activo</h4>
                <p>Las certificaciones de pesaje se sellarán localmente en la báscula y se sincronizarán al recuperar enlace.</p>
              </div>
            </div>
          ` : ''}

          <!-- Entregas Pendientes por Pesar -->
          <div style="margin-bottom: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div>
                <h3 style="font-size: 17px; font-weight: 800; color: var(--jade-selva);">Cola de báscula en turno (${pendientes.length})</h3>
                <p style="font-size: 13px; color: var(--muted); margin: 0;">Entregas físicas recibidas en plataforma esperando lectura</p>
              </div>
              <span class="space-row-tag">${pendientes.length > 0 ? 'Vehículo en rampa' : 'Báscula despejada'}</span>
            </div>

            ${pendientes.length === 0 ? `
              <div class="card p01-card-watermark" style="padding: 36px 24px; text-align: center; color: var(--muted);">
                <div style="width: 60px; height: 60px; border-radius: 50%; background: var(--cera); border: 1.5px solid var(--cera-border); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: var(--jade-selva);">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="3" x2="12" y2="21"/><path d="M5 8h14"/><path d="M3 13l2-5 2 5a3 3 0 0 1-4 0z"/><path d="M17 13l2-5 2 5a3 3 0 0 1-4 0z"/></svg>
                </div>
                <strong style="color: var(--jade-selva); font-size: 17px; font-family: var(--font-display);">No hay vehículos en plataforma de báscula</strong>
                <p style="font-size: 13.5px; margin: 8px auto 18px; max-width: 480px; line-height: 1.5;">
                  Cuando un apicultor prepare una remisión desde su apiario, se registrará automáticamente en esta cola para ser pesado y certificado.
                </p>
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P03');">
                  Ir al espacio de productor para remitir miel
                </button>
              </div>
            ` : pendientes.map(rec => `
              <div class="card p01-card-watermark" style="margin-bottom: 24px; border: 2px solid var(--line); border-radius: var(--radius-lg); overflow: hidden;">
                
                <!-- Barra superior de la entrega -->
                <div style="background: var(--cera); padding: 16px 24px; border-bottom: 1.5px solid var(--cera-border); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <span class="view-code-tag" style="font-family: var(--font-mono); font-size: 13.5px;">${escapeHtml(rec.id)}</span>
                    <div>
                      <strong style="color: var(--jade-selva); font-size: 16px;">${escapeHtml(rec.productor)}</strong>
                      <span style="font-size: 12.5px; color: var(--muted); margin-left: 8px;">· ${escapeHtml(rec.apiario || 'Apiario Principal')}</span>
                    </div>
                  </div>
                  <span class="badge badge-warning" style="font-family: var(--font-mono);">Turno en plataforma</span>
                </div>

                <div style="padding: 24px;">
                  
                  <!-- P3. Display LCD de la Báscula Torrey 500kg -->
                  <div class="scale-lcd-card">
                    <div class="scale-lcd-header">
                      <span class="scale-lcd-brand">BÁSCULA INDUSTRIAL DE PISO · TORREY 500KG #02</span>
                      <span class="scale-lcd-status">
                        <span class="scale-lcd-status-dot"></span>
                        CALIBRADA Y ESTABLE
                      </span>
                    </div>

                    <div class="scale-lcd-display">
                      <span class="scale-lcd-digits" id="lcdDigits_${rec.id}">${rec.kgDeclarados.toFixed(2)}</span>
                      <span class="scale-lcd-unit">KG NETOS</span>
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; font-family: var(--font-mono); font-size: 11.5px; color: #7ECBA8; border-top: 1px solid #1E352F; padding-top: 10px; margin-top: 8px;">
                      <span>TARA: 0.00 KG (TAMBORES DESTILADOS)</span>
                      <span>OPERADOR: DON DONACIANO (PESADOR CERTIFICADO)</span>
                    </div>
                  </div>

                  <!-- Comparador en Vivo Declarado vs Báscula -->
                  <div class="scale-comparator-box">
                    <div class="scale-comparator-grid">
                      <div class="comparator-col">
                        <div class="comparator-label">1. Declarado por apicultor</div>
                        <div class="comparator-val" style="color: var(--muted); font-size: 22px;">${rec.kgDeclarados.toFixed(2)} kg</div>
                        <div style="font-size: 11.5px; color: var(--muted-light); margin-top: 3px;">Folio de salida de apiario</div>
                      </div>

                      <div class="comparator-arrow">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                      </div>

                      <div class="comparator-col">
                        <div class="comparator-label" style="color: var(--jade-selva);">2. Peso certificado báscula</div>
                        <div class="comparator-val" id="compVal_${rec.id}">${rec.kgDeclarados.toFixed(2)} kg</div>
                        <div style="font-size: 11.5px; color: var(--jade-selva); margin-top: 3px;" id="compDiffMsg_${rec.id}">Pesaje idéntico sin diferencias</div>
                      </div>
                    </div>
                  </div>

                  <!-- Campos de Ajuste Físico y Humedad -->
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; margin-bottom: 20px;">
                    <div class="form-group">
                      <label class="form-label" for="basculaKg_${rec.id}">
                        Ajuste de peso en báscula (kg) <span class="req">*</span>
                      </label>
                      <input type="number" id="basculaKg_${rec.id}" class="form-control" value="${rec.kgDeclarados.toFixed(2)}" step="0.5" min="0.1" style="font-family: var(--font-mono); font-size: 18px; font-weight: 800; color: var(--jade-selva);" oninput="window.CooperaLote.onBasculaWeightChange('${rec.id}', ${rec.kgDeclarados}, this.value);" required>
                      <div class="form-hint">Puedes probar variaciones (ej. 48.00 kg para ver conciliación)</div>
                    </div>

                    <div class="form-group">
                      <label class="form-label" for="humedad_${rec.id}">
                        Lectura de refractómetro (%) <span class="req">*</span>
                      </label>
                      <input type="number" id="humedad_${rec.id}" class="form-control" value="${rec.humedad || 18.2}" step="0.1" style="font-family: var(--font-mono); font-weight: 700;">
                      <div class="form-hint">Norma de exportación europea: ≤ 19.0%</div>
                    </div>

                    <div class="form-group">
                      <label class="form-label" for="basculaSel_${rec.id}">Equipo de pesaje</label>
                      <select id="basculaSel_${rec.id}" class="form-control">
                        <option selected>Báscula de Piso Torrey 500kg (#02)</option>
                        <option>Báscula Mecánica #01 (Respaldo)</option>
                      </select>
                    </div>
                  </div>

                  <!-- Explicación humana de diferencia en tiempo real -->
                  <div id="diffAlertLive_${rec.id}" style="display: none; margin-bottom: 20px; padding: 14px 18px; background: var(--tierra-subtle); border: 1.5px solid var(--tierra-border); border-radius: var(--radius); color: var(--tierra-roja); font-size: 13.5px;">
                    <div style="display: flex; gap: 10px; align-items: flex-start;">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink: 0; margin-top: 1px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      <div id="diffAlertText_${rec.id}">
                        <!-- Inyectado dinámicamente -->
                      </div>
                    </div>
                  </div>

                  <div style="display: flex; justify-content: flex-end; align-items: center; gap: 12px; padding-top: 18px; border-top: 1px solid var(--line);">
                    <button class="btn-primary" type="button" id="btnConfirmBascula_${rec.id}" onclick="window.CooperaLote.aceptarRecepcionBascula('${rec.id}', document.getElementById('basculaKg_${rec.id}').value, document.getElementById('humedad_${rec.id}').value, document.getElementById('basculaSel_${rec.id}').value);" style="display: inline-flex; align-items: center; gap: 8px;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      <span id="btnTextBascula_${rec.id}">Certificar pesaje completo y acreditar a bodega</span>
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Historial de Recepciones en Báscula -->
          <div class="card p01-card-watermark">
            <div class="card-header">
              <div>
                <h3 class="card-title" style="font-family: var(--font-display); font-size: 18px;">Historial de tickets certificados en báscula</h3>
                <p style="font-size: 13px; color: var(--muted); margin: 2px 0 0 0;">Certificaciones emitidas con sello de pesador oficial</p>
              </div>
              <span class="space-row-tag">Total acumulado en bodega: ${store.organizacion.bodegaKg.toFixed(2)} kg</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Apicultor</th>
                    <th>Fecha</th>
                    <th>Declarado</th>
                    <th>Báscula Torrey</th>
                    <th>Humedad</th>
                    <th>Certificación</th>
                  </tr>
                </thead>
                <tbody>
                  ${store.organizacion.recepcionesHistorial.map(h => `
                    <tr>
                      <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${escapeHtml(h.id)}</strong></td>
                      <td>${escapeHtml(h.productor)}</td>
                      <td>${escapeHtml(h.fecha)}</td>
                      <td>${(h.kgDeclarados || h.kgBascula).toFixed(2)} kg</td>
                      <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${h.kgBascula.toFixed(2)} kg</strong></td>
                      <td>${h.humedad}%</td>
                      <td>
                        <span class="${h.estado === 'Aceptada en bodega' ? 'p01-badge-success' : 'badge badge-warning'}" style="font-family: var(--font-mono);">
                          ${escapeHtml(h.estado)}
                        </span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['O04'] = function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Detalle del Lote LOT-2026-MAYA-001</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Genealogía, aportaciones, movimientos y certificados asociados.</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('C01a');">${ICONS.link} Compartir QR</button>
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
    };

CooperaLote.SCREEN_RENDERERS['O05'] = function (variant) {
      const store = getStore();
      const isInsuf = variant === 'conflicto' || variant === 'saldo-insuficiente';
      const bodegaKg = store.organizacion.bodegaKg;

      return `
        <div>
          <!-- Cabecera de Página Jade & Oro -->
          <div class="cockpit-box">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
              <div>
                <h2 class="cockpit-title">Inventario y movimientos (Kardex)</h2>
                <p class="cockpit-subtitle">Distingue existencia física real, comprometido en pedidos y disponible para venta.</p>
              </div>
              <button class="btn-primary" onclick="window.CooperaLote.openAjusteModal();" style="background: linear-gradient(135deg, #F5A623 0%, #D97706 100%); color: #1C1304; font-weight: 800; border: none;">
                Ajuste de inventario
              </button>
            </div>
          </div>

          ${isInsuf ? `
            <div class="diff-alert-box">
              ${ICONS.alert}
              <div>
                <h4>Saldo insuficiente para la salida</h4>
                <p>Se intentó despachar más kilogramos de los que hay disponibles en bodega. La operación no se confirmó.</p>
              </div>
            </div>
          ` : ''}

          <!-- Triple Saldo Reactivo del Sistema -->
          <div class="stats-grid">
            <div class="stat-card" style="border-top: 3px solid #0F3D30;">
              <div class="stat-label">1. Existencia física en bodega</div>
              <div class="stat-value">${bodegaKg.toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">Pesaje real en tanques</div>
            </div>
            <div class="stat-card" style="border-top: 3px solid #C59B27;">
              <div class="stat-label">2. Comprometido en pedidos</div>
              <div class="stat-value">0.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Sin apartados pendientes</div>
            </div>
            <div class="stat-card" style="border-top: 3px solid #10B981;">
              <div class="stat-label">3. Disponible para nuevas ventas</div>
              <div class="stat-value" style="color: #0F3D30;">${bodegaKg.toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">Existencia menos compromisos</div>
            </div>
          </div>

          <!-- Kardex de Movimientos Vinculados -->
          <div class="card p01-card-watermark">
            <div class="card-header">
              <h3 class="card-title">Bitácora de movimientos vinculados</h3>
              <span class="space-row-tag">Trazabilidad completa</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Origen / Vínculo</th>
                    <th>Cambio</th>
                    <th>Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  ${(store.organizacion.salidasHistorial || []).map(sal => `
                    <tr>
                      <td><strong>${escapeHtml(sal.id)}</strong></td>
                      <td>${escapeHtml(sal.fecha)}</td>
                      <td><span class="space-row-tag">Salida comercial</span></td>
                      <td>${escapeHtml(sal.detalle)} (${escapeHtml(sal.cliente)})</td>
                      <td style="color: #DC2626; font-weight: 800;">-${sal.kg.toFixed(2)} kg</td>
                      <td><strong>${bodegaKg.toFixed(2)} kg</strong></td>
                    </tr>
                  `).join('')}
                  ${store.organizacion.recepcionesHistorial.map(rec => `
                    <tr>
                      <td><strong>${escapeHtml(rec.id)}</strong></td>
                      <td>${escapeHtml(rec.fecha)}</td>
                      <td><span class="p01-badge-success">Entrada acopio</span></td>
                      <td>Entrega recibida (${escapeHtml(rec.productor)})</td>
                      <td style="color: #0F3D30; font-weight: 800;">+${rec.kgBascula.toFixed(2)} kg</td>
                      <td><strong>${(bodegaKg + (store.organizacion.salidasHistorial?.[0]?.kg || 0)).toFixed(2)} kg</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['O06'] = function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Archivo de Evidencias y Documentos</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Comprobantes de pesada, análisis de laboratorio y remisiones sanitarias auditables.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.showToast('Subida de archivos inmutables habilitada para personal de báscula y calidad.');">+ Subir archivo</button>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Evidencias del Lote LOT-2026-MAYA-001</h3>
              <span class="badge badge-success">2 comprobantes inmutables</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Archivo / Folio</th>
                    <th>Tipo de Evidencia</th>
                    <th>Registro Asociado</th>
                    <th>Subido por</th>
                    <th>Estado de Revisión</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong>ticket_bascula_015.jpg</strong>
                      <div style="font-size: 11px; font-family: var(--font-mono); color: var(--muted);">SHA256: 8f9b...a12c</div>
                    </td>
                    <td>Comprobante de báscula</td>
                    <td>Entrega ENT-015 (100.00 kg)</td>
                    <td>Operador de Báscula</td>
                    <td><span class="badge badge-success">Certificado</span></td>
                    <td>
                      <button class="btn-secondary btn-sm" onclick="window.CooperaLote.openViewTicketModal({ folio: 'ENT-2026-015', fecha: '05 Nov 2026', tipo: 'Comprobante Oficial de Báscula', kg: 100.00, origen: 'Apiario El Tajonal · Mateo Pech', sello: 'Báscula Certificada' });">
                        Ver ticket
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>analisis_lab_ciad_lote1.pdf</strong>
                      <div style="font-size: 11px; font-family: var(--font-mono); color: var(--muted);">Norma EU · Humedad 18.2%</div>
                    </td>
                    <td>Dictamen de laboratorio</td>
                    <td>Lote LOT-2026-MAYA-001</td>
                    <td>Inspector de Calidad</td>
                    <td><span class="badge badge-success">Aprobado QR</span></td>
                    <td>
                      <button class="btn-secondary btn-sm" onclick="window.CooperaLote.openLabCertModal('CIAD-LAB-2026-01');">
                        Ver dictamen
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
