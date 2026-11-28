/**
 * CooperaLote - Pantallas de Trazabilidad, Consulta y Auditoría
 * C01a: Compartir Lote y Configuración de QR Público
 * C01b: Consulta Pública QR del Frasco ("El Camino de la Miel" en 4 Pasos Físicos)
 * C02: Cola Local Offline (Registros Pendientes de Conexión)
 * C03a: Reportes de Trazabilidad y Balance
 * C03b: Bitácora Inmutable y Auditoría Criptográfica
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};
  CooperaLote.SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS || {};

  const getStore = () => CooperaLote.getStore();
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const ICONS = CooperaLote.ICONS;

CooperaLote.SCREEN_RENDERERS['C01a'] = function () {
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
                <div style="margin-bottom: 16px; color: var(--text-muted); display: flex; justify-content: center;">${ICONS.phone}</div>
                <div style="font-size: 12px; font-weight: 700; color: var(--ink); margin-top: 8px;">QR de Consulta</div>
                <button class="btn-secondary btn-sm" style="margin-top: 10px; width: 100%;" onclick="window.CooperaLote.navigateTo('C01b');">
                  Ver como visitante →
                </button>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; pt-3; border-top: 1px solid var(--line);">
              <button class="btn-danger btn-sm">Retirar publicación del QR</button>
              <button class="btn-primary btn-sm" onclick="window.CooperaLote.showToast('Enlace de consulta copiado al portapapeles');">
                ${ICONS.clipboard} Copiar enlace público
              </button>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['C01b'] = function () {
      return `
        <div style="min-height: 100vh; background: var(--bg); padding-bottom: 50px;">
          <header class="public-view-topbar" style="background: var(--surface); border-bottom: 1px solid var(--line); padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; box-shadow: var(--shadow-sm);">
            <div class="public-brand" style="display: flex; align-items: center; gap: 10px; font-weight: 800; color: var(--jade-selva); font-size: 16px;">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C59B27" stroke-width="2.2" stroke-linejoin="round">
                <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                <circle cx="12" cy="12.5" r="3" fill="#C59B27"/>
              </svg>
              <span>CooperaLote · Trazabilidad de Origen</span>
            </div>
            <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('A01');">
              Acceso a la plataforma
            </button>
          </header>

          <div style="max-width: 620px; margin: 32px auto 0; width: 100%; padding: 0 16px; box-sizing: border-box;">
            <!-- Tarjeta Maestra del Frasco -->
            <div class="card" style="padding: 32px 28px; border-top: 6px solid var(--miel-viva); border-radius: 18px; box-shadow: 0 16px 40px rgba(15, 61, 48, 0.08); background: var(--surface);">
              
              <!-- Encabezado de Certificación -->
              <div style="text-align: center; margin-bottom: 24px;">
                <div style="display: inline-flex; align-items: center; gap: 6px; background: rgba(16, 185, 129, 0.12); color: #047857; font-size: 12.5px; font-weight: 800; padding: 4px 14px; border-radius: 999px; margin-bottom: 10px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Trazabilidad y Pureza Verificada por Cooperativa
                </div>
                <h1 style="font-size: 24px; font-weight: 850; color: var(--jade-selva); margin: 0 0 6px 0;">Miel Pura Multiflora de Selva Maya</h1>
                <p style="font-size: 13.5px; color: var(--muted); margin: 0;">Cosecha artesanal y comercio justo · Península de Yucatán</p>
              </div>

              <!-- Ficha de Identificación del Frasco -->
              <div style="background: var(--cera); border: 1px dashed var(--cera-border); border-radius: 12px; padding: 18px 20px; margin-bottom: 26px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
                  <div>
                    <div style="font-size: 11px; font-weight: 800; color: var(--muted-light); text-transform: uppercase; letter-spacing: 0.5px;">Identificador de Lote</div>
                    <div style="font-size: 20px; font-weight: 850; color: var(--jade-selva); font-family: var(--font-mono); margin-top: 2px;">LOT-2026-MAYA-001</div>
                    <div style="font-size: 13px; color: var(--ink); margin-top: 3px;">Frasco de vidrio grado alimenticio · Contenido neto: <strong>500 g</strong></div>
                  </div>
                  <button type="button" class="btn-primary btn-sm" style="background: var(--jade-selva); border-color: var(--jade-selva); font-size: 12px; padding: 6px 12px;" onclick="window.CooperaLote.openLabCertModal('LAB-HUM-2026-03');">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 4px; vertical-align: -1px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                    Ver Dictamen de Calidad
                  </button>
                </div>
              </div>

              <!-- Indicadores Físico-Químicos Destacados -->
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 28px; text-align: center;">
                <div style="background: var(--surface-alt); padding: 12px 8px; border-radius: 10px; border: 1px solid var(--line);">
                  <div style="font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase;">Humedad</div>
                  <div style="font-size: 18px; font-weight: 850; color: #047857; margin-top: 2px;">18.2%</div>
                  <div style="font-size: 10.5px; color: var(--muted-light);">Norma EU: &le; 19%</div>
                </div>
                <div style="background: var(--surface-alt); padding: 12px 8px; border-radius: 10px; border: 1px solid var(--line);">
                  <div style="font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase;">Frescura HMF</div>
                  <div style="font-size: 18px; font-weight: 850; color: #047857; margin-top: 2px;">11.4 mg</div>
                  <div style="font-size: 10.5px; color: var(--muted-light);">Límite: &le; 40 mg/kg</div>
                </div>
                <div style="background: var(--surface-alt); padding: 12px 8px; border-radius: 10px; border: 1px solid var(--line);">
                  <div style="font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase;">Pureza C4</div>
                  <div style="font-size: 18px; font-weight: 850; color: var(--jade-selva); margin-top: 2px;">100% Pura</div>
                  <div style="font-size: 10.5px; color: var(--muted-light);">Sin jarabes</div>
                </div>
              </div>

              <!-- El Camino de la Miel: 4 Pasos Físicos -->
              <div style="margin-bottom: 28px;">
                <h3 style="font-size: 15px; font-weight: 800; color: var(--jade-selva); margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 8px;">
                  <span style="display: inline-block; width: 8px; height: 8px; background: var(--miel-viva); border-radius: 50%;"></span>
                  El Camino de Esta Miel
                </h3>

                <div style="display: flex; flex-direction: column; gap: 16px; position: relative;">
                  <!-- Paso 1 -->
                  <div style="display: flex; gap: 14px; align-items: flex-start;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--cera); border: 2px solid var(--miel-viva); color: var(--jade-selva); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0;">1</div>
                    <div style="flex: 1; background: var(--surface-alt); padding: 12px 16px; border-radius: 10px; border: 1px solid var(--line);">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <strong style="color: var(--ink); font-size: 13.5px;">Cosecha en Colmena · Apiario El Tajonal</strong>
                        <span style="font-size: 11.5px; color: var(--muted-light); font-family: var(--font-mono);">02/Nov/2026</span>
                      </div>
                      <p style="font-size: 12.5px; color: var(--muted); margin: 0; line-height: 1.4;">
                        Apicultor: <strong>Mateo Pech Chan</strong> (Socio #PROD-001). Floración predominante de <em>Dzidzilché</em> y <em>Tajonal</em> silvestre, libre de pesticidas y deforestación.
                      </p>
                    </div>
                  </div>

                  <!-- Paso 2 -->
                  <div style="display: flex; gap: 14px; align-items: flex-start;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--cera); border: 2px solid var(--miel-viva); color: var(--jade-selva); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0;">2</div>
                    <div style="flex: 1; background: var(--surface-alt); padding: 12px 16px; border-radius: 10px; border: 1px solid var(--line);">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <strong style="color: var(--ink); font-size: 13.5px;">Certificación Física en Báscula de Acopio</strong>
                        <button type="button" class="btn-link" style="color: var(--primary); font-size: 11.5px; padding: 0; border: none; background: none; cursor: pointer; text-decoration: underline; font-weight: 600;" onclick="window.CooperaLote.openViewTicketModal({ folio: 'REC-089', fecha: '04 Nov 2026', tipo: 'Recepción en Báscula de Acopio', kg: 100.00, origen: 'Apiario El Tajonal · Don Mateo Pech', sello: 'Báscula Certificada' });">
                          Ver Comprobante
                        </button>
                      </div>
                      <p style="font-size: 12.5px; color: var(--muted); margin: 0; line-height: 1.4;">
                        Comprobante foliado <strong>REC-089</strong> en báscula industrial calibrada. Medición óptica de humedad al <strong>18.2%</strong> antes del vaciado al lote.
                      </p>
                    </div>
                  </div>

                  <!-- Paso 3 -->
                  <div style="display: flex; gap: 14px; align-items: flex-start;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--cera); border: 2px solid var(--miel-viva); color: var(--jade-selva); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0;">3</div>
                    <div style="flex: 1; background: var(--surface-alt); padding: 12px 16px; border-radius: 10px; border: 1px solid var(--line);">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <strong style="color: var(--ink); font-size: 13.5px;">Homogeneización y Filtrado en Frío</strong>
                        <span style="font-size: 11.5px; color: var(--muted-light); font-family: var(--font-mono);">Tanque A (Acero 304)</span>
                      </div>
                      <p style="font-size: 12.5px; color: var(--muted); margin: 0; line-height: 1.4;">
                        Filtrado mecánico de impurezas finas sin calentamiento térmico ni pasteurización. Mantiene intactas las enzimas vivas, diastasa e inmunoglobulinas naturales.
                      </p>
                    </div>
                  </div>

                  <!-- Paso 4 -->
                  <div style="display: flex; gap: 14px; align-items: flex-start;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--jade-selva); border: 2px solid var(--jade-selva); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0;">4</div>
                    <div style="flex: 1; background: var(--surface-alt); padding: 12px 16px; border-radius: 10px; border: 1px solid var(--line);">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <strong style="color: var(--ink); font-size: 13.5px;">Envasado Foliado y Distribución Justa</strong>
                        <span class="badge badge-success" style="font-size: 11px;">Garantía de Origen</span>
                      </div>
                      <p style="font-size: 12.5px; color: var(--muted); margin: 0; line-height: 1.4;">
                        Sellado hermético con código QR inmutable. El 100% de la liquidación de cosecha se abona sin intermediarios abusivos a las familias apicultoras.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Pie de Confianza y Respaldo -->
              <div style="background: rgba(197, 155, 39, 0.08); border: 1px solid rgba(197, 155, 39, 0.25); border-radius: 10px; padding: 14px; text-align: center; margin-bottom: 20px;">
                <p style="font-size: 12.5px; color: var(--ink); margin: 0; line-height: 1.5;">
                  <strong>Respaldo Cooperativo Inmutable</strong><br>
                  Los datos mostrados en esta consulta corresponden a mediciones directas en báscula electrónica y dictamen de laboratorio auditado.
                </p>
              </div>

              <div style="text-align: center;">
                <button type="button" class="btn-secondary" style="font-size: 13px; padding: 8px 18px;" onclick="window.CooperaLote.navigateTo('A01');">
                  ← Volver al portal institucional
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['C02'] = function () {
      const store = getStore();
      const queue = store.organizacion.offlineQueue || [];

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Cola de Registros Locales (Modo Offline)</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Información capturada en campo sin conexión a internet. Los datos se almacenan en el dispositivo hasta su sincronización.</p>
            </div>
            ${queue.length > 0 ? `
              <button class="btn-primary" onclick="window.CooperaLote.syncAllOfflineQueue();">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="margin-right: 6px; vertical-align: -2px;"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                Sincronizar todos (${queue.length})
              </button>
            ` : ''}
          </div>

          <div class="card">
            ${queue.length === 0 ? `
              <div style="text-align: center; padding: 42px 20px;">
                <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(16, 185, 129, 0.12); color: #047857; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <h3 style="font-size: 18px; font-weight: 850; color: var(--jade-selva); margin-bottom: 6px;">Dispositivo al día y sincronizado</h3>
                <p style="font-size: 13.5px; color: var(--muted); max-width: 480px; margin: 0 auto 20px; line-height: 1.5;">
                  Todos los pesajes en campo, entregas y registros apícolas han sido respaldados con éxito en la base de datos central de la cooperativa. No hay registros pendientes en la cola local.
                </p>
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('P01');">
                  Ir al resumen apícola
                </button>
              </div>
            ` : `
              <div class="card-header">
                <h3 class="card-title">Registros locales por sincronizar</h3>
                <span class="badge badge-warning">${queue.length} pendientes</span>
              </div>
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Ref. Temporal</th>
                      <th>Tipo de Registro</th>
                      <th>Detalle de Captura</th>
                      <th>Hora Local</th>
                      <th>Estado</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${queue.map(item => `
                      <tr>
                        <td><strong style="font-family: var(--font-mono);">${escapeHtml(item.id)}</strong></td>
                        <td>${escapeHtml(item.tipo)}</td>
                        <td>${escapeHtml(item.detalle)}</td>
                        <td style="font-size: 12.5px; color: var(--muted);">${escapeHtml(item.hora)}</td>
                        <td><span class="badge badge-warning">${escapeHtml(item.estado)}</span></td>
                        <td>
                          <button class="btn-primary btn-sm" onclick="window.CooperaLote.syncOfflineRecord('${item.id}');">
                            Sincronizar ahora
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['C03a'] = function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Reportes de Trazabilidad y Balance</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Exportaciones certificadas con marca de demostración.</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.showToast('Generando CSV...');">Exportar CSV</button>
              <button class="btn-primary btn-sm" onclick="window.CooperaLote.showToast('Descargando Reporte PDF...');">Exportar PDF</button>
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
    };

CooperaLote.SCREEN_RENDERERS['C03b'] = function () {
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
    };
})(typeof window !== 'undefined' ? window : globalThis);
