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
                    <td>${totalEntradas.toFixed(2)} kg</td>
                    <td>${totalSalidas.toFixed(2)} kg</td>
                    <td><strong style="color: #0F3D30;">${bodegaKg.toFixed(2)} kg</strong></td>
                    <td><span class="${bodegaKg > 0 ? 'p01-badge-success' : 'badge badge-warning'}">${bodegaKg > 0 ? 'Aprobado para venta' : 'Esperando acopio en báscula'}</span></td>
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
            <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">Todavía no hay productores registrados.</h2>
            <p style="color: var(--muted); font-size: 14px; margin: 8px auto 20px;">
              El padrón está vacío. Registra un productor para empezar a gestionar lotes, acopios y entregas.
            </p>
            <button class="btn-primary" onclick="window.CooperaLote.openNewProductorModal();">+ Registrar productor</button>
          </div>
        `;
      }

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Padrón de productores</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Registrar a alguien en el padrón no equivale a otorgarle acceso al sistema. Vincular acceso es una acción separada (sistema.md §2 y §6 O02).</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.openNewProductorModal();">+ Registrar productor</button>
          </div>

          <div class="card">
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre del productor</th>
                    <th>Procedencia</th>
                    <th>Aportación acumulada</th>
                    <th>Acceso al sistema</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map(prod => `
                    <tr>
                      <td><strong style="font-family: var(--font-mono); color: var(--jade-selva);">${escapeHtml(prod.id)}</strong></td>
                      <td><strong>${escapeHtml(prod.nombre)}</strong></td>
                      <td>${escapeHtml(prod.ubicacion)}</td>
                      <td><strong style="font-family: var(--font-mono);">${(prod.aportacionKg || 0).toFixed(2)} kg</strong></td>
                      <td>
                        <span class="${prod.accesoVinculado || prod.estado === 'Cuenta vinculada' ? 'badge badge-success' : 'badge badge-warning'}">
                          ${prod.accesoVinculado || prod.estado === 'Cuenta vinculada' ? 'Acceso vinculado' : 'Sólo en padrón (Sin acceso)'}
                        </span>
                      </td>
                      <td style="display: flex; gap: 6px;">
                        <button class="btn-secondary btn-sm" onclick="window.CooperaLote.openProductorFichaModal('${prod.id}');">Ficha</button>
                        ${!prod.accesoVinculado && prod.estado !== 'Cuenta vinculada' ? `
                          <button class="btn-primary btn-sm" onclick="window.CooperaLote.openVincularProductorModal('${prod.id}');">Vincular acceso</button>
                        ` : ''}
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

CooperaLote.SCREEN_RENDERERS['O03'] = function (variant) {
      const store = getStore();
      const isOffline = variant === 'offline' || variant === 'sin-conexion';
      const pendientes = store.organizacion.recepcionesPendientes || [];

      return `
        <div>
          <!-- Cabecera de Recepción de entregas (Fiel a O03-principal-desktop-r2.png y sistema.md §6 O03) -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 22px; font-weight: 800; color: var(--ink); margin: 0;">Entregas · Recepción de productores</h2>
              <p style="font-size: 13.5px; color: var(--muted); margin: 4px 0 0 0;">La entrega remitida llega con sus datos sin recaptura. Diferencia de peso solicita motivo y revisión sin sobrescribir lo declarado.</p>
            </div>
            <div style="display: flex; gap: 8px; align-items: center;">
              <span class="badge badge-success">Por recibir (${pendientes.length})</span>
              <span class="badge badge-neutral">Recibidas (${(store.organizacion.recepcionesHistorial || []).length})</span>
            </div>
          </div>

          ${isOffline ? `
            <div class="diff-alert-box">
              ${ICONS.clock}
              <div>
                <h4>Modo sin conexión · Guardado provisional</h4>
                <p>Las recepciones capturadas sin conexión se guardan provisionalmente en este dispositivo (C02) hasta recuperar conexión.</p>
              </div>
            </div>
          ` : ''}

          <!-- Entregas Por recibir -->
          <div style="margin-bottom: 24px;">
            ${pendientes.length === 0 ? `
              <div class="card" style="padding: 36px 24px; text-align: center; color: var(--muted);">
                <strong style="color: var(--jade-selva); font-size: 17px; display: block; margin-bottom: 6px;">No hay entregas pendientes por recibir</strong>
                <p style="font-size: 13.5px; margin: 0 auto 18px; max-width: 480px; line-height: 1.5;">
                  Cuando un productor envíe una entrega desde Mis entregas (P03), aparecerá en esta pestaña Por recibir con sus datos declarados.
                </p>
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.setRole('productor'); window.CooperaLote.navigateTo('P03');">
                  Ir a Mis entregas (P03) para remitir una entrega
                </button>
              </div>
            ` : pendientes.map(rec => `
              <div class="card" style="margin-bottom: 20px; border: 1.5px solid var(--line);">
                <div class="card-header">
                  <div>
                    <span class="view-code-tag" style="font-family: var(--font-mono);">${escapeHtml(rec.id)}</span>
                    <strong style="font-size: 16px; color: var(--ink); margin-left: 8px;">Entrega ${escapeHtml(rec.id)}</strong>
                  </div>
                  <span class="badge badge-warning">Por recibir</span>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
                  <!-- Detalle de recepción -->
                  <div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
                      <div>
                        <label class="form-label">Productor</label>
                        <input type="text" class="form-control" value="${escapeHtml(rec.productor)}" readonly style="background: var(--surface-alt);">
                      </div>
                      <div>
                        <label class="form-label">Origen</label>
                        <input type="text" class="form-control" value="${escapeHtml(rec.procedencia || 'Othón P. Blanco')}" readonly style="background: var(--surface-alt);">
                      </div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 14px;">
                      <div>
                        <label class="form-label">Peso declarado</label>
                        <input type="text" class="form-control" value="${rec.kgDeclarados.toFixed(2)} kg" readonly style="background: var(--surface-alt); font-weight: 700;">
                      </div>
                      <div>
                        <label class="form-label" for="basculaKg_${rec.id}">Peso recibido (kg) *</label>
                        <input type="number" id="basculaKg_${rec.id}" class="form-control" value="${rec.kgDeclarados.toFixed(2)}" step="0.5" min="0.1" style="font-weight: 800; color: var(--jade-selva);" oninput="window.CooperaLote.onBasculaWeightChange('${rec.id}', ${rec.kgDeclarados}, this.value);" required>
                      </div>
                      <div>
                        <label class="form-label">Diferencia</label>
                        <input type="text" id="compVal_${rec.id}" class="form-control" value="0.00 kg" readonly style="background: var(--surface-alt); font-weight: 700;">
                      </div>
                    </div>

                    <div class="form-group" style="margin-bottom: 14px;">
                      <label class="form-label" for="motivoDiff_${rec.id}">Observación / Motivo de diferencia (obligatorio si hay diferencia)</label>
                      <input type="text" id="motivoDiff_${rec.id}" class="form-control" placeholder="Indica el motivo si el peso recibido difiere del declarado">
                      <div class="form-hint" id="compDiffMsg_${rec.id}">Sin diferencia entre peso declarado y peso recibido.</div>
                    </div>

                    <div id="diffAlertLive_${rec.id}" style="display: none; margin-bottom: 14px; padding: 12px 14px; background: #FFF3D6; border: 1.5px solid #E5C365; border-radius: 8px; color: #694500; font-size: 13px;">
                      <div id="diffAlertText_${rec.id}"></div>
                    </div>
                  </div>

                  <!-- Resumen de revisión lateral (Fiel a O03-principal-desktop-r2.png) -->
                  <div style="background: var(--surface-alt); border: 1px solid var(--line); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                      <h4 style="font-size: 15px; font-weight: 800; color: var(--ink); margin: 0 0 12px 0;">Resumen de revisión</h4>
                      <div style="font-size: 12.5px; color: var(--muted); margin-bottom: 4px;">Organización receptora</div>
                      <div style="font-size: 14px; font-weight: 750; color: var(--ink); margin-bottom: 12px;">${escapeHtml(store.organizacion.nombre)}</div>

                      <div style="font-size: 12.5px; color: var(--muted); margin-bottom: 4px;">Total a recibir en inventario</div>
                      <div style="font-size: 22px; font-weight: 850; color: var(--jade-selva); margin-bottom: 12px;" id="lcdDigits_${rec.id}">${rec.kgDeclarados.toFixed(2)} kg</div>

                      <div style="font-size: 12px; color: var(--muted); line-height: 1.45; background: #FFFFFF; padding: 10px; border-radius: 8px; border: 1px solid var(--line);">
                        Revisa los datos de la entrega y confirma la recepción. El productor verá el resultado en Mis entregas (P03).
                      </div>
                    </div>

                    <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;">
                      <button type="button" class="btn-secondary btn-sm" onclick="window.CooperaLote.guardarBorradorOffline('Recepción provisional', 'Entrega ${escapeHtml(rec.id)} de ${escapeHtml(rec.productor)}');">
                        Guardar borrador
                      </button>
                      <button class="btn-primary btn-sm" type="button" id="btnConfirmBascula_${rec.id}" onclick="window.CooperaLote.aceptarRecepcionBascula('${rec.id}', document.getElementById('basculaKg_${rec.id}').value, document.getElementById('motivoDiff_${rec.id}').value);">
                        <span id="btnTextBascula_${rec.id}">Confirmar recepción</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Pestaña Recibidas -->
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Entregas recibidas</h3>
                <p style="font-size: 13px; color: var(--muted); margin: 2px 0 0 0;">Entregas confirmadas por la organización</p>
              </div>
              <span class="space-row-tag">Existencia actual: ${store.organizacion.bodegaKg.toFixed(2)} kg</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Productor</th>
                    <th>Origen</th>
                    <th>Fecha</th>
                    <th>Peso declarado</th>
                    <th>Peso recibido</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  ${(store.organizacion.recepcionesHistorial || []).length === 0 ? `
                    <tr>
                      <td colspan="7" style="text-align: center; padding: 22px; color: var(--muted);">Aún no hay entregas confirmadas en este periodo.</td>
                    </tr>
                  ` : store.organizacion.recepcionesHistorial.map(h => `
                    <tr>
                      <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${escapeHtml(h.id)}</strong></td>
                      <td>${escapeHtml(h.productor)}</td>
                      <td>${escapeHtml(h.procedencia || 'Othón P. Blanco')}</td>
                      <td>${escapeHtml(h.fecha)}</td>
                      <td>${(h.kgDeclarados || h.kgBascula).toFixed(2)} kg</td>
                      <td><strong style="color: var(--jade-selva); font-family: var(--font-mono);">${h.kgBascula.toFixed(2)} kg</strong></td>
                      <td>
                        <span class="${h.estado === 'Recibida' || h.estado === 'Aceptada en bodega' ? 'p01-badge-success' : 'badge badge-warning'}">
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
      const store = getStore();
      const org = store.organizacion || {};
      const recepciones = org.recepcionesHistorial || [];
      const totalRecibido = recepciones.reduce((sum, r) => sum + (r.kgBascula || 0), 0);
      const totalDespachado = (org.salidasHistorial || []).reduce((sum, s) => sum + (s.kg || 0), 0);
      const bodegaActual = org.bodegaKg || 0;

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Detalle del Lote LOT-2026-MAYA-001</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Genealogía, aportaciones reales en báscula, movimientos y certificados asociados.</p>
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
              <span class="badge badge-success">Lote Homogéneo · ${escapeHtml(org.nombre)}</span>
            </div>
            ${recepciones.length === 0 ? `
              <div style="padding: 28px 18px; text-align: center; color: var(--muted);">
                <p style="margin: 0 0 12px 0; font-size: 14px;">Aún no hay entregas pesadas en báscula para conformar este lote.</p>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('O03');">Ir a báscula de recepción →</button>
              </div>
            ` : `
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
                    ${recepciones.map(rec => {
                      const pct = totalRecibido > 0 ? ((rec.kgBascula / totalRecibido) * 100).toFixed(1) : '100.0';
                      return `
                        <tr>
                          <td><strong>${escapeHtml(rec.productor)}</strong></td>
                          <td><span style="font-family: var(--font-mono); color: var(--jade-selva); font-weight: 700;">${escapeHtml(rec.id)}</span></td>
                          <td>${escapeHtml(rec.fecha)}</td>
                          <td><strong>${rec.kgBascula.toFixed(2)} kg</strong></td>
                          <td>${pct}%</td>
                          <td>${rec.humedad || 18.2}% de humedad (Grado Exportación)</td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>

          <!-- Estado Físico y Movimientos del Lote -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Volumen acopiado en lote</div>
              <div class="stat-value">${totalRecibido.toFixed(2)} <span class="unit">kg</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Despachado en ventas</div>
              <div class="stat-value">${totalDespachado.toFixed(2)} <span class="unit">kg</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Existencia actual en tanque</div>
              <div class="stat-value" style="color: var(--primary);">${bodegaActual.toFixed(2)} <span class="unit">kg</span></div>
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
      const store = getStore();
      const evidencias = store.organizacion?.evidenciasList || [];

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Evidencias y revisión documental</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Revisado no significa certificación. Los archivos privados nunca se publican automáticamente por QR (sistema.md §6 O06).</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.showToast('Selecciona tipo, fecha, archivo (JPG, PNG o PDF, máx. 10 MB) y registro vinculado.');">+ Adjuntar evidencia</button>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Archivos y comprobantes vinculados</h3>
              <span class="badge badge-neutral">${evidencias.length} documento(s)</span>
            </div>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Archivo</th>
                    <th>Tipo</th>
                    <th>Registro vinculado</th>
                    <th>Autor y fecha</th>
                    <th>Estado de revisión</th>
                    <th>Privacidad</th>
                  </tr>
                </thead>
                <tbody>
                  ${evidencias.map(ev => `
                    <tr>
                      <td><strong>${escapeHtml(ev.archivo)}</strong></td>
                      <td>${escapeHtml(ev.tipo)}</td>
                      <td><span style="font-family: var(--font-mono); font-weight: 700; color: var(--jade-selva);">${escapeHtml(ev.vinculo)}</span></td>
                      <td>${escapeHtml(ev.autor)} · ${escapeHtml(ev.fecha)}</td>
                      <td>
                        <span class="badge ${ev.estadoRevision === 'Revisado' ? 'badge-success' : 'badge-warning'}">
                          ${escapeHtml(ev.estadoRevision)}
                        </span>
                      </td>
                      <td><span class="badge badge-info">${escapeHtml(ev.privacidad)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
