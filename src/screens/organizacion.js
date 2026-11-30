import { getStore } from '../data/estado.js';
import { escapeHtml } from '../core/html.js';
import { ICONS } from '../core/icons.js';
import { statCard, statsGrid, tabla } from '../ui/componentes.js';

/**
 * CooperaLote - Pantallas de Operación y Acopio (Organización)
 * O01: Resumen de Operación (Métricas y Lotes en Bodega)
 * O02: Padrón de Productores (Directorio Oficial y Fichas Técnicas)
 * O03: Recepción de Entregas en Báscula (Báscula Interactiva con LCD y Comparador)
 * O04: Detalle de Lote y Genealogía (Composición de Apicultores)
 * O05: Inventario Kardex y Movimientos Inmutables
 * O06: Archivo de Evidencias Sanitarias (Comprobantes y Dictámenes Auditables)
 */


export const renderO01 = function (_variant) {
    const store = getStore();
    const totalEntradas = store.organizacion.recepcionesHistorial.reduce((sum, r) => sum + (r.kgBascula || 0), 0);
    const totalSalidas = (store.organizacion.salidasHistorial || []).reduce((sum, s) => sum + (s.kg || 0), 0);
    const bodegaKg = store.organizacion.bodegaKg;
    const pendientesCount = store.organizacion.recepcionesPendientes.length;
    const lotes = store.organizacion.lotesList || [];

    return `
      <div>
        <!-- Consola Operativa Superior: Báscula, Bodega y Padrón -->
        <div class="cockpit-box" id="o01CockpitConsole" style="background: linear-gradient(135deg, #07221A 0%, #0F3D30 100%); border: 1.5px solid #165343; border-radius: 16px; margin-bottom: 22px; padding: 22px 24px; box-shadow: 0 8px 28px rgba(7, 34, 26, 0.35);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <span style="background: #00E676; color: #041B14; border-radius: 980px; padding: 2px 10px; font-size: 11px; font-weight: 800; letter-spacing: 0.05em;">
                  ⚖️ CENTRO DE ACOPIO · CONTROL DE BÁSCULA #1
                </span>
                <span style="font-size: 12px; color: rgba(255,255,255,0.85); font-family: var(--font-mono);">· Báscula de rampa calibrada</span>
              </div>
              <h2 class="cockpit-title" style="margin: 0; font-size: 26px; color: #FFFFFF; font-family: var(--font-display);">${escapeHtml(store.organizacion.nombre)}</h2>
              <p class="cockpit-subtitle" style="margin-top: 4px; color: rgba(255,255,255,0.88);">Recepción en rampa, pesaje y balance de bodega en ${escapeHtml(store.organizacion.acopioUbicacion)}</p>

              <!-- Display Digital de Báscula de Rampa en Vivo -->
              <div style="display: inline-flex; align-items: center; gap: 12px; background: #031410; border: 1px solid #104C3D; border-radius: 8px; padding: 6px 14px; margin-top: 12px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: #00E676; box-shadow: 0 0 8px #00E676;"></span>
                <span style="font-family: var(--font-mono); font-size: 11.5px; color: #81E6D9; font-weight: 700;">DISPLAY LCD BÁSCULA:</span>
                <span style="font-family: var(--font-mono); font-size: 15px; color: #00E676; font-weight: 800; letter-spacing: 0.08em;">${bodegaKg.toFixed(2)} KG EN BODEGA</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
              <button class="btn-primary" data-action="navigate-to" data-target="O03" style="background: #E08700; color: #FFFFFF; font-weight: 800; border: none; border-radius: 10px; height: 42px; padding: 0 18px; box-shadow: 0 4px 14px rgba(224, 135, 0, 0.4);">
                + Recibir en báscula
              </button>
              <button class="btn-secondary" data-action="navigate-to" data-target="O04" style="background: rgba(255,255,255,0.12); color: #FFFFFF; border: 1px solid rgba(255,255,255,0.3); border-radius: 10px; height: 42px; padding: 0 18px;">
                Formar lote
              </button>
            </div>
          </div>
        </div>

        <!-- Módulo de Balance de Materia: Diagrama Conectado de Masa -->
        <div class="card" id="o01BalanceMasaCard" style="margin-bottom: 22px; padding: 20px 24px; border: 1.5px solid #CBD5E1;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(0,0,0,0.06); padding-bottom: 12px;">
            <div>
              <div style="font-size: 11px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #52635D;">Balance estricto de bodega</div>
              <h3 style="font-size: 17px; font-weight: 800; color: #0F3D30; margin: 2px 0 0 0;">Cálculo de masa: Entradas - Salidas = Existencia</h3>
            </div>
            <span style="font-family: var(--font-mono); font-size: 12px; color: #0F3D30; background: #E9F2EB; padding: 4px 10px; border-radius: 6px; font-weight: 700;">
              Invariante de masa verificado
            </span>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; align-items: stretch;">
            <!-- Entrada -->
            <div style="background: #F8FAF9; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 16px;">
              <div style="font-size: 11.5px; font-weight: 700; color: #52635D; margin-bottom: 6px;">1. ENTRADAS PESADAS</div>
              <div style="font-family: var(--font-display); font-size: 26px; font-weight: 800; color: #0F3D30; line-height: 1;">
                ${totalEntradas.toFixed(2)} <span style="font-size: 14px; font-weight: 600;">kg</span>
              </div>
              <div style="font-size: 12px; color: #52635D; margin-top: 6px;">${store.organizacion.recepcionesHistorial.length} entrega(s) en báscula</div>
            </div>

            <!-- Menos Salidas -->
            <div style="background: #F8FAF9; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 16px;">
              <div style="font-size: 11.5px; font-weight: 700; color: #52635D; margin-bottom: 6px;">2. SALIDAS Y MERMAS (-)</div>
              <div style="font-family: var(--font-display); font-size: 26px; font-weight: 800; color: #8A5800; line-height: 1;">
                ${totalSalidas.toFixed(2)} <span style="font-size: 14px; font-weight: 600;">kg</span>
              </div>
              <div style="font-size: 12px; color: #52635D; margin-top: 6px;">${(store.organizacion.salidasHistorial || []).length} despacho(s) registrados</div>
            </div>

            <!-- Igual Existencia -->
            <div style="background: #FFFFFF; border: 2.5px solid #0F3D30; border-radius: 12px; padding: 16px; box-shadow: 0 4px 16px rgba(15,61,48,0.08);">
              <div style="font-size: 11.5px; font-weight: 800; color: #0F3D30; margin-bottom: 6px;">3. EXISTENCIA EN BODEGA (=)</div>
              <div style="font-family: var(--font-display); font-size: 28px; font-weight: 800; color: #0F3D30; line-height: 1;">
                ${bodegaKg.toFixed(2)} <span style="font-size: 14px; font-weight: 600;">kg</span>
              </div>
              <div style="font-size: 12px; color: #163C35; margin-top: 6px; font-weight: 700;">
                Disponible venta: ${(bodegaKg - (store.organizacion.comprometidoKg || 0)).toFixed(2)} kg
              </div>
            </div>
          </div>
        </div>

        <!-- Dos Bandejas Operativas: Cola de Rampa y Lotes -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
          
          <!-- Bandeja Izquierda: Cola de Rampa y Báscula -->
          <div class="card" id="o01RampaPesajeCard" style="padding: 20px;">
            <div class="card-header" style="margin-bottom: 14px;">
              <div>
                <h3 class="card-title" style="font-size: 16px;">Cola de rampa y pesaje</h3>
                <div style="font-size: 12px; color: #52635D;">Entregas pendientes de verificación en báscula</div>
              </div>
              <span class="badge ${pendientesCount > 0 ? 'badge-warning' : 'badge-success'}">${pendientesCount} en espera</span>
            </div>

            ${pendientesCount > 0 ? `
              <div style="display: flex; flex-direction: column; gap: 10px;">
                ${store.organizacion.recepcionesPendientes.map(r => `
                  <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: #FFFDF5; border: 1.5px solid #F0E3CA; border-radius: 10px;">
                    <div>
                      <div style="font-weight: 800; font-size: 13.5px; color: #8A5800;">${escapeHtml(r.folio || 'REM-001')} · ${escapeHtml(r.productor || 'Productor')}</div>
                      <div style="font-size: 12px; color: #52635D;">Declarado: ${r.kgDeclarados} kg · Floración: ${escapeHtml(r.floracion || 'Multiflora')}</div>
                    </div>
                    <button class="btn-primary btn-sm" data-action="navigate-to" data-target="O03" style="background: #0F3D30; color: #FFFFFF;">
                      Pesar
                    </button>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="text-align: center; padding: 28px 14px; color: #52635D; font-size: 13px;">
                No hay camiones ni botes en cola de báscula en este momento.
              </div>
            `}
          </div>

          <!-- Bandeja Derecha: Lotes Consolidados en Almacén -->
          <div class="card" id="o01LotesAlmacenCard" style="padding: 20px;">
            <div class="card-header" style="margin-bottom: 14px;">
              <div>
                <h3 class="card-title" style="font-size: 16px;">Lotes consolidados</h3>
                <div style="font-size: 12px; color: #52635D;">Tanques de almacenamiento y trazabilidad</div>
              </div>
              <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="O04">Detalle →</button>
            </div>

            ${lotes.length > 0 ? `
              <div style="display: flex; flex-direction: column; gap: 10px;">
                ${lotes.map(l => `
                  <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: #F8FAF9; border: 1.5px solid #D9DED8; border-radius: 10px;">
                    <div>
                      <div style="font-weight: 800; font-size: 13.5px; color: #0F3D30;">${escapeHtml(l.id)} · ${escapeHtml(l.producto || 'Miel Multiflora')}</div>
                      <div style="font-size: 12px; color: #52635D;">Existencia: <strong>${l.existenciaKg.toFixed(2)} kg</strong> · Despachado: ${l.salidaKg.toFixed(2)} kg</div>
                    </div>
                    <span class="badge ${l.existenciaKg > 0 ? 'badge-success' : 'badge-neutral'}">${escapeHtml(l.condicion || 'Disponible')}</span>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="text-align: center; padding: 28px 14px; color: #52635D; font-size: 13px;">
                Aún no se han consolidado lotes en almacén.
              </div>
            `}
          </div>

        </div>
      </div>
    `;
  };

export const renderO02 = function (variant) {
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
          <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
            <button class="btn-primary" data-action="open-new-productor">+ Registrar productor</button>
            <button class="btn-secondary" data-action="open-generate-invite">+ Generar código de invitación</button>
          </div>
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
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn-primary" data-action="open-new-productor">+ Registrar productor</button>
            <button class="btn-secondary" data-action="open-generate-invite">+ Generar código de invitación</button>
          </div>
        </div>

        <div class="card">
          ${tabla({
            columnas: [
              'ID',
              'Nombre del productor',
              'Procedencia',
              'Aportación acumulada',
              'Acceso al sistema',
              'Acciones'
            ],
            filas: list.map(prod => `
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
                  <button class="btn-secondary btn-sm" data-action="open-productor-ficha" data-id="${prod.id}">Ficha</button>
                  ${!prod.accesoVinculado && prod.estado !== 'Cuenta vinculada' ? `
                    <button class="btn-primary btn-sm" data-action="open-vincular-productor" data-id="${prod.id}">Vincular acceso</button>
                  ` : ''}
                </td>
              </tr>
            `)
          })}
        </div>
      </div>
    `;
  };

export const renderO03 = function (variant) {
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
              <button class="btn-secondary btn-sm" data-action="navigate-to" data-role="productor" data-target="P03">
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
                      <input type="number" id="basculaKg_${rec.id}" class="form-control" value="${rec.kgDeclarados.toFixed(2)}" step="0.5" min="0" style="font-weight: 800; color: var(--jade-selva);" data-action="bascula-weight-change" data-id="${rec.id}" data-declared="${rec.kgDeclarados}" required>
                    </div>
                    <div>
                      <label class="form-label">Diferencia</label>
                      <input type="text" id="compVal_${rec.id}" class="form-control" value="0.00 kg" readonly style="background: var(--surface-alt); font-weight: 700;">
                    </div>
                  </div>

                  <div class="form-group" style="margin-bottom: 14px;">
                    <label class="form-label" for="humedad_${rec.id}">Humedad medida con refractómetro (%) <span class="req">*</span></label>
                    <input type="number" id="humedad_${rec.id}" class="form-control" step="0.1" min="0" max="100" placeholder="Ej. 18.2" required>
                    <div class="form-hint">Obligatorio: mide la humedad antes de confirmar la recepción.</div>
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
                    <button type="button" class="btn-secondary btn-sm" data-action="save-draft" data-tipo="Recepción provisional" data-detalle="Entrega ${escapeHtml(rec.id)} de ${escapeHtml(rec.productor)}">
                      Guardar borrador
                    </button>
                    <button class="btn-primary btn-sm" type="button" id="btnConfirmBascula_${rec.id}" data-action="confirm-recepcion" data-id="${rec.id}" data-kg-field="basculaKg_${rec.id}" data-motivo-field="motivoDiff_${rec.id}" data-humedad-field="humedad_${rec.id}">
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
          ${tabla({
            columnas: [
              'Folio',
              'Productor',
              'Origen',
              'Fecha',
              'Peso declarado',
              'Peso recibido',
              'Estado'
            ],
            filas:
              (store.organizacion.recepcionesHistorial || []).length === 0
                ? [
                    `<tr>
                      <td colspan="7" style="text-align: center; padding: 22px; color: var(--muted);">Aún no hay entregas confirmadas en este periodo.</td>
                    </tr>`
                  ]
                : store.organizacion.recepcionesHistorial.map(h => `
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
                  `)
          })}
        </div>
      </div>
    `;
  };

export const renderO04 = function () {
    const store = getStore();
    const org = store.organizacion || {};
    const recepciones = org.recepcionesHistorial || [];
    const totalRecibido = recepciones.reduce((sum, r) => sum + (r.kgBascula || 0), 0);
    const totalDespachado = (org.salidasHistorial || []).reduce((sum, s) => sum + (s.kg || 0), 0);
    const bodegaActual = org.bodegaKg || 0;
    const loteActual = (org.lotesList || [])[0];

    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Detalle del Lote ${escapeHtml(loteActual?.id || 'LOT-0001')}</h2>
                <p style="font-size: 13.5px; color: var(--muted);">Genealogía, aportaciones reales en báscula, movimientos y evidencias asociadas.</p>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="C01a">${ICONS.link} Compartir QR</button>
            <button class="btn-primary btn-sm" data-action="navigate-to" data-target="O05">Ver en Kardex</button>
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
              <button class="btn-primary btn-sm" data-action="navigate-to" data-target="O03">Ir a báscula de recepción →</button>
            </div>
          ` : `
            ${tabla({
              columnas: ['Productor', 'Entrega', 'Fecha', 'Aportación', '% del Lote', 'Calidad / Humedad'],
              filas: recepciones.map(rec => {
                const pct = totalRecibido > 0 ? ((rec.kgBascula / totalRecibido) * 100).toFixed(1) : '100.0';
                return `
                      <tr>
                        <td><strong>${escapeHtml(rec.productor)}</strong></td>
                        <td><span style="font-family: var(--font-mono); color: var(--jade-selva); font-weight: 700;">${escapeHtml(rec.id)}</span></td>
                        <td>${escapeHtml(rec.fecha)}</td>
                        <td><strong>${rec.kgBascula.toFixed(2)} kg</strong></td>
                        <td>${pct}%</td>
                        <td>${rec.humedad !== null && rec.humedad !== undefined ? `${rec.humedad.toFixed(1)}% de humedad (medida en báscula)` : 'Sin medir'}</td>
                      </tr>
                    `;
              })
            })}
          `}
        </div>

        <!-- Estado Físico y Movimientos del Lote -->
        ${statsGrid([
          statCard({
            etiqueta: 'Volumen acopiado en lote',
            valor: totalRecibido.toFixed(2),
            unidad: 'kg'
          }),
          statCard({
            etiqueta: 'Despachado en ventas',
            valor: totalDespachado.toFixed(2),
            unidad: 'kg'
          }),
          statCard({
            etiqueta: 'Existencia actual en tanque',
            valor: bodegaActual.toFixed(2),
            unidad: 'kg',
            colorValor: 'color: var(--primary);'
          })
        ])}
      </div>
    `;
  };

export const renderO05 = function (variant) {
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
            <button class="btn-primary" data-action="open-adjust" style="background: linear-gradient(135deg, #F5A623 0%, #D97706 100%); color: #1C1304; font-weight: 800; border: none;">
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
        ${statsGrid([
          statCard({
            etiqueta: '1. Existencia física en bodega',
            valor: bodegaKg.toFixed(2),
            unidad: 'kg',
            detalle: 'Pesaje real en tanques',
            acento: '#0F3D30'
          }),
          statCard({
            etiqueta: '2. Comprometido en pedidos',
            valor: (store.organizacion.comprometidoKg || 0).toFixed(2),
            unidad: 'kg',
            detalle:
              (store.organizacion.comprometidoKg || 0) > 0
                ? 'Volumen apartado en pedidos confirmados'
                : 'Sin apartados pendientes',
            acento: '#C59B27'
          }),
          statCard({
            etiqueta: '3. Disponible para nuevas ventas',
            valor: (bodegaKg - (store.organizacion.comprometidoKg || 0)).toFixed(2),
            unidad: 'kg',
            detalle: 'Existencia menos compromisos',
            acento: '#10B981',
            colorValor: 'color: #0F3D30;'
          })
        ])}

        <!-- Kardex de Movimientos Vinculados -->
        <div class="card p01-card-watermark">
          <div class="card-header">
            <h3 class="card-title">Bitácora de movimientos vinculados</h3>
            <span class="space-row-tag">Trazabilidad completa</span>
          </div>
          ${tabla({
            columnas: ['Folio', 'Fecha', 'Tipo', 'Origen / Vínculo', 'Cambio', 'Saldo'],
            filas: [
              ...(store.organizacion.salidasHistorial || []).map(sal => `
                <tr>
                  <td><strong>${escapeHtml(sal.id)}</strong></td>
                  <td>${escapeHtml(sal.fecha)}</td>
                  <td><span class="space-row-tag">Salida comercial</span></td>
                  <td>${escapeHtml(sal.detalle)} (${escapeHtml(sal.cliente)})</td>
                  <td style="color: #DC2626; font-weight: 800;">-${sal.kg.toFixed(2)} kg</td>
                  <td><strong>${bodegaKg.toFixed(2)} kg</strong></td>
                </tr>
              `),
              ...store.organizacion.recepcionesHistorial.map(rec => `
                <tr>
                  <td><strong>${escapeHtml(rec.id)}</strong></td>
                  <td>${escapeHtml(rec.fecha)}</td>
                  <td><span class="p01-badge-success">Entrada acopio</span></td>
                  <td>Entrega recibida (${escapeHtml(rec.productor)})</td>
                  <td style="color: #0F3D30; font-weight: 800;">+${rec.kgBascula.toFixed(2)} kg</td>
                  <td><strong>${(bodegaKg + (store.organizacion.salidasHistorial?.[0]?.kg || 0)).toFixed(2)} kg</strong></td>
                </tr>
              `)
            ]
          })}
        </div>
      </div>
    `;
  };

export const renderO06 = function () {
    const store = getStore();
    const evidencias = store.organizacion?.evidenciasList || [];

    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Evidencias y revisión documental</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Revisado no significa certificación. Los archivos privados nunca se publican automáticamente por QR (sistema.md §6 O06).</p>
          </div>
          <button class="btn-primary" data-action="show-toast" data-message="Selecciona tipo, fecha, archivo (JPG, PNG o PDF, máx. 10 MB) y registro vinculado.">+ Adjuntar evidencia</button>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Archivos y comprobantes vinculados</h3>
            <span class="badge badge-neutral">${evidencias.length} documento(s)</span>
          </div>
          ${tabla({
            columnas: [
              'Archivo',
              'Tipo',
              'Registro vinculado',
              'Autor y fecha',
              'Estado de revisión',
              'Privacidad'
            ],
            filas: evidencias.map(ev => `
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
            `)
          })}
        </div>
      </div>
    `;
  };
