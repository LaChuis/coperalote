import { CooperaLote } from '../core/global.js';
import { getStore } from '../data/estado.js';
import { saveStore } from '../data/estado.js';
import { escapeHtml } from '../core/html.js';
import { ICONS } from '../core/icons.js';
import { tabla } from '../ui/componentes.js';

/**
 * CooperaLote - Pantallas de Trazabilidad, Pendientes y Reportes (C01a, C01b, C02, C03a, C03b)
 * Fiel a la especificación oficial en mockups/sistema.md §6 y README.md §7.3.H:
 * - C01a: Compartir lote (selección de campos autorizados y vista previa antes de publicar).
 * - C01b: Consulta pública QR (Sólo Producto, Lote, Organización, Procedencia general y Fecha; sin nombres personales ni documentos privados; aclara que son datos declarados por la organización y no certificación).
 * - C02: Pendientes y conflictos ("Guardado en este dispositivo; todavía no afecta tus saldos").
 * - C03a / C03b: Reportes e historial con antes/después.
 */


export function toggleLotePublicacionQr(publicar) {
  const store = getStore();
  store.organizacion.lotePublicoActivo = Boolean(publicar);
  saveStore(store);
  CooperaLote.showToast?.(publicar ? 'Información pública del lote LOT-0001 actualizada' : 'Publicación del QR retirada');
  CooperaLote.renderCurrentScreen?.();
}

export function exportarReporteCsv() {
  const store = getStore();
  const org = store.organizacion || {};
  const recepciones = org.recepcionesHistorial || [];
  const salidas = org.salidasHistorial || [];
  const pedidos = org.pedidosList || [];

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const filas = [
    ['Marca', 'EXPORTACION FICTICIA DE DEMOSTRACION - COOPERALOTE'],
    ['Espacio', org.nombre || 'Organizacion'],
    ['Periodo', 'Corte al 06 nov 2026'],
    ['Existencia fisica (kg)', (org.bodegaKg || 0).toFixed(2)],
    ['Comprometido (kg)', (org.comprometidoKg || 0).toFixed(2)],
    ['Perdidas documentadas (kg)', (org.perdidasKg || 0).toFixed(2)],
    [],
    ['Folio', 'Seccion', 'Fecha', 'Origen o Cliente', 'Cantidad (kg)', 'Importe (MXN)', 'Cobrado (MXN)', 'Estado']
  ];

  for (const r of recepciones) {
    filas.push([
      r.id,
      'Recepcion de entrega',
      r.fecha,
      r.productor,
      (r.kgBascula || 0).toFixed(2),
      '',
      '',
      r.estado
    ]);
  }

  for (const s of salidas) {
    filas.push([
      s.id,
      'Salida comercial',
      s.fecha,
      s.cliente,
      `-${(s.kg || 0).toFixed(2)}`,
      '',
      '',
      'Despachado'
    ]);
  }

  for (const p of pedidos) {
    filas.push([
      p.id,
      'Pedido comercial',
      p.fechaEntrega,
      p.cliente,
      (p.kgTotales || 0).toFixed(2),
      (p.totalMxn || 0).toFixed(2),
      (p.cobradoMxn || 0).toFixed(2),
      `${p.estadoPedido} / ${p.estadoCobro}`
    ]);
  }

  const contenido = '\uFEFF' + filas.map((f) => f.map(escapeCsv).join(',')).join('\r\n');
  if (
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function' &&
    typeof document !== 'undefined' &&
    typeof document.body?.appendChild === 'function'
  ) {
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'cooperalote-reporte-corte-ficticio.csv';
    document.body.appendChild(enlace);
    if (typeof enlace.click === 'function') enlace.click();
    if (typeof enlace.remove === 'function') enlace.remove();
    URL.revokeObjectURL(url);
  }
  CooperaLote.showToast?.('Reporte CSV descargado (cooperalote-reporte-corte-ficticio.csv)');
  return contenido;
}

export function exportarReportePdf() {
  CooperaLote.showToast?.('Preparando vista de impresión / PDF del reporte...');
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
}


export const renderC01a = function () {
  const store = getStore();
  const org = store.organizacion || {};
  const lote = (org.lotesList && org.lotesList[0]) || {
    id: 'LOT-0001',
    producto: 'Miel de abeja',
    procedencia: 'Othón P. Blanco',
    fecha: '05 nov 2026'
  };
  const isActivo = org.lotePublicoActivo !== false;

  return `
    <div>
      <div style="margin-bottom: 20px;">
        <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Publicar lote · Compartir QR público</h2>
        <p style="font-size: 13.5px; color: var(--muted);">Revisa la información autorizada del lote antes de publicarla. No publica contactos, documentos privados, cantidades internas ni identidades personales.</p>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
        <!-- Columna Izquierda: Información del lote autorizada (Fiel a C01a-principal-desktop-r2.png) -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Información del lote</h3>
            <span class="badge ${isActivo ? 'badge-success' : 'badge-warning'}">${isActivo ? 'Publicación activa' : 'Publicación retirada'}</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div class="form-group" style="margin: 0;">
              <label class="form-label">Producto *</label>
              <input type="text" class="form-control" value="${escapeHtml(lote.producto)}" readonly style="background: var(--surface-alt);">
            </div>

            <div class="form-group" style="margin: 0;">
              <label class="form-label">Lote *</label>
              <input type="text" class="form-control" value="${escapeHtml(lote.id)}" readonly style="background: var(--surface-alt); font-family: var(--font-mono); font-weight: 700;">
            </div>

            <div class="form-group" style="margin: 0;">
              <label class="form-label">Organización pública *</label>
              <input type="text" class="form-control" value="${escapeHtml(org.nombre)}" readonly style="background: var(--surface-alt);">
            </div>

            <div class="form-group" style="margin: 0;">
              <label class="form-label">Origen general *</label>
              <input type="text" class="form-control" value="${escapeHtml(lote.procedencia || 'Othón P. Blanco')}" readonly style="background: var(--surface-alt);">
            </div>

            <div class="form-group" style="margin: 0;">
              <label class="form-label">Fecha *</label>
              <input type="text" class="form-control" value="${escapeHtml(lote.fecha || '05 nov 2026')}" readonly style="background: var(--surface-alt);">
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--line); flex-wrap: wrap; gap: 10px;">
            ${isActivo ? `
              <button class="btn-danger btn-sm" data-action="toggle-lote-publicacion" data-publicar="false">Retirar publicación</button>
            ` : `
              <button class="btn-primary btn-sm" data-action="toggle-lote-publicacion" data-publicar="true">Publicar información</button>
            `}
            <button class="btn-primary btn-sm" data-action="show-toast" data-message="Enlace público copiado al portapapeles">
              ${ICONS.clipboard} Copiar enlace
            </button>
          </div>
        </div>

        <!-- Columna Derecha: Vista previa de publicación con QR ilustrativo -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Vista previa de publicación</h3>
              <p style="font-size: 12.5px; color: var(--muted); margin: 2px 0 0 0;">Así se mostrará la información del lote al consultarse.</p>
            </div>
            <span class="badge badge-success">Autorizado</span>
          </div>

          <div style="background: var(--surface-alt); border: 1.5px solid var(--line); border-radius: 12px; padding: 18px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;">
            <div style="display: flex; flex-direction: column; gap: 10px; font-size: 13.5px;">
              <div>
                <div style="font-size: 11.5px; color: var(--muted); font-weight: 700;">Producto</div>
                <strong style="color: var(--ink);">${escapeHtml(lote.producto)}</strong>
              </div>
              <div>
                <div style="font-size: 11.5px; color: var(--muted); font-weight: 700;">Lote</div>
                <strong style="color: var(--ink); font-family: var(--font-mono);">${escapeHtml(lote.id)}</strong>
              </div>
              <div>
                <div style="font-size: 11.5px; color: var(--muted); font-weight: 700;">Organización pública</div>
                <strong style="color: var(--ink);">${escapeHtml(org.nombre)}</strong>
              </div>
              <div>
                <div style="font-size: 11.5px; color: var(--muted); font-weight: 700;">Procedencia general</div>
                <strong style="color: var(--ink);">${escapeHtml(lote.procedencia || 'Othón P. Blanco')}</strong>
              </div>
              <div>
                <div style="font-size: 11.5px; color: var(--muted); font-weight: 700;">Fecha</div>
                <strong style="color: var(--ink);">${escapeHtml(lote.fecha || '05 nov 2026')}</strong>
              </div>
            </div>

            <div style="text-align: center; padding: 12px; background: #FFFFFF; border: 1px solid var(--line); border-radius: 10px;">
              <svg width="96" height="96" viewBox="0 0 100 100" fill="#163C35">
                <rect x="10" y="10" width="28" height="28" fill="none" stroke="#163C35" stroke-width="6"/>
                <rect x="18" y="18" width="12" height="12"/>
                <rect x="62" y="10" width="28" height="28" fill="none" stroke="#163C35" stroke-width="6"/>
                <rect x="70" y="18" width="12" height="12"/>
                <rect x="10" y="62" width="28" height="28" fill="none" stroke="#163C35" stroke-width="6"/>
                <rect x="18" y="70" width="12" height="12"/>
                <rect x="46" y="14" width="8" height="8"/>
                <rect x="46" y="30" width="8" height="16"/>
                <rect x="14" y="46" width="16" height="8"/>
                <rect x="46" y="54" width="16" height="8"/>
                <rect x="70" y="46" width="16" height="8"/>
                <rect x="62" y="66" width="10" height="10"/>
                <rect x="78" y="76" width="12" height="12"/>
                <rect x="46" y="74" width="8" height="16"/>
              </svg>
              <div style="font-size: 11px; color: var(--muted); margin-top: 4px; font-weight: 600;">QR ilustrativo</div>
            </div>
          </div>

          <div style="margin-top: 16px; font-size: 12px; color: var(--muted); line-height: 1.45;">
                            Privacidad de la vista pública: las identidades de productores individuales, teléfonos, domicilios, precios y documentos internos están excluidos de la vista pública.
          </div>

          <div style="margin-top: 16px; display: flex; justify-content: flex-end;">
            <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="C01b">
              Abrir vista pública de visitante (C01b) →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
};

export const renderC01b = function (variant) {
  const store = getStore();
  const org = store.organizacion || {};
  const lote = (org.lotesList && org.lotesList[0]) || {
    id: 'LOT-0001',
    producto: 'Miel de abeja',
    procedencia: 'Othón P. Blanco',
    fecha: '05 nov 2026'
  };
  const isRetirado = variant === 'retirado' || org.lotePublicoActivo === false;

  return `
    <div style="min-height: 100vh; background: var(--bg); padding-bottom: 50px;">
      <!-- Cabecera pública mínima sin navegación interna (sistema.md §6 C01) -->
      <header class="public-view-topbar" style="background: var(--surface); border-bottom: 1px solid var(--line); padding: 14px 24px; display: flex; justify-content: space-between; align-items: center;">
        <div class="public-brand" style="display: flex; align-items: center; gap: 10px; font-weight: 800; color: var(--jade-selva); font-size: 16px;">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#B47C24" stroke-width="2.2" stroke-linejoin="round">
            <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
            <circle cx="12" cy="12.5" r="3" fill="#B47C24"/>
          </svg>
          <span>CooperaLote</span>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          ${CooperaLote.puedeVolverAtras?.() ? `
            <button class="btn-secondary btn-sm" data-action="navigate-back" title="Volver a donde estabas">
              ← Volver
            </button>
          ` : ''}
          <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="A01">
            Acceso a la plataforma
          </button>
        </div>
      </header>

      <div style="max-width: 520px; margin: 36px auto 0; width: 100%; padding: 0 16px; box-sizing: border-box;">
        ${isRetirado ? `
          <!-- Estado: Publicación retirada (Fiel a C01b-retirado-mobile-r2.png y sistema.md §6 C01) -->
          <div class="card" style="padding: 36px 24px; text-align: center;">
            <h1 style="font-size: 22px; font-weight: 800; color: #163C35; margin: 0 0 10px 0;">Esta información ya no está disponible</h1>
            <p style="font-size: 14px; color: #52635D; margin: 0 auto 20px; line-height: 1.5;">
              La organización retiró la publicación pública de este lote. La consulta retirada no revela datos del lote ni abre navegación privada.
            </p>
            <button type="button" class="btn-secondary btn-sm" data-action="navigate-to" data-target="A01">
              Acerca de CooperaLote
            </button>
          </div>
        ` : `
          <!-- Vista pública de una columna fiel a C01b-principal-mobile-r2.png y sistema.md §6 C01 -->
          <div style="margin-bottom: 20px;">
            <h1 style="font-size: 28px; font-weight: 800; color: #163C35; margin: 0 0 8px 0;">Procedencia del producto</h1>
            <p style="font-size: 14.5px; color: #52635D; margin: 0; line-height: 1.45;">
              Información declarada por la organización; no constituye certificación.
            </p>
          </div>

          <div class="card" style="padding: 26px 24px; border-radius: 14px; background: #FFFFFF; border: 1.5px solid #D9DED8;">
            <!-- 1. Producto y Lote -->
            <div style="display: flex; align-items: center; gap: 18px; padding-bottom: 20px; border-bottom: 1px solid #D9DED8;">
              <div style="width: 64px; height: 64px; border-radius: 14px; background: #F8F6EF; border: 1.5px solid #D9DED8; display: flex; align-items: center; justify-content: center; color: #163C35; flex-shrink: 0;">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12"/><path d="M7 3v3l-2 3v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-2-3V3"/><circle cx="12" cy="14" r="3" stroke="#B47C24"/></svg>
              </div>
              <div>
                <div style="font-size: 12.5px; color: #52635D; font-weight: 600;">Producto</div>
                <div style="font-size: 22px; font-weight: 800; color: #163C35; margin-bottom: 6px;">${escapeHtml(lote.producto)}</div>
                <div style="font-size: 12.5px; color: #52635D; font-weight: 600;">Lote</div>
                <div style="font-size: 18px; font-weight: 800; color: #163C35; font-family: var(--font-mono);">${escapeHtml(lote.id)}</div>
              </div>
            </div>

            <!-- 2. Organización -->
            <div style="display: flex; align-items: center; gap: 16px; padding: 18px 0; border-bottom: 1px solid #D9DED8;">
              <div style="color: #163C35;">${ICONS.users}</div>
              <div>
                <div style="font-size: 12.5px; color: #52635D; font-weight: 600;">Organización</div>
                <div style="font-size: 17px; font-weight: 800; color: #163C35;">${escapeHtml(org.nombre)}</div>
              </div>
            </div>

            <!-- 3. Procedencia general -->
            <div style="display: flex; align-items: center; gap: 16px; padding: 18px 0; border-bottom: 1px solid #D9DED8;">
              <div style="color: #163C35;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div>
                <div style="font-size: 12.5px; color: #52635D; font-weight: 600;">Procedencia general</div>
                <div style="font-size: 17px; font-weight: 800; color: #163C35;">${escapeHtml(lote.procedencia || 'Othón P. Blanco')}</div>
              </div>
            </div>

            <!-- 4. Fecha -->
            <div style="display: flex; align-items: center; gap: 16px; padding-top: 18px;">
              <div style="color: #163C35;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <div>
                <div style="font-size: 12.5px; color: #52635D; font-weight: 600;">Fecha</div>
                <div style="font-size: 17px; font-weight: 800; color: #163C35;">${escapeHtml(lote.fecha || '05 nov 2026')}</div>
              </div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
};

export const renderC02 = function () {
  const store = getStore();
  const queue = store.organizacion.offlineQueue || [];

  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Pendientes y conflictos (Cola local)</h2>
          <p style="font-size: 13.5px; color: var(--muted);">Guardado en este dispositivo; todavía no afecta tus saldos confirmados hasta revisar y enviar.</p>
        </div>
        ${queue.length > 0 ? `
          <button class="btn-primary" data-action="sync-all-offline">
            Revisar y enviar todos (${queue.length})
          </button>
        ` : ''}
      </div>

      <div class="card">
        ${queue.length === 0 ? `
          <div style="text-align: center; padding: 42px 20px;">
            <h3 style="font-size: 18px; font-weight: 800; color: var(--jade-selva); margin-bottom: 6px;">No tienes capturas provisionales pendientes</h3>
            <p style="font-size: 13.5px; color: var(--muted); max-width: 480px; margin: 0 auto 20px; line-height: 1.5;">
              Cuando guardes un borrador sin conexión en Producción (P02) o Recepción (O03), se conservará aquí con referencia temporal sin sumar a tus saldos hasta que lo confirmes.
            </p>
            <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="P01">
              Volver a Mi resumen
            </button>
          </div>
        ` : `
          <div class="card-header">
            <h3 class="card-title">Capturas provisionales en este dispositivo</h3>
            <span class="badge badge-warning">${queue.length} por enviar</span>
          </div>
          ${tabla({
            columnas: ['Referencia temporal', 'Tipo', 'Detalle', 'Fecha', 'Estado', 'Acción'],
            filas: queue.map(item => `
              <tr>
                <td><strong style="font-family: var(--font-mono);">${escapeHtml(item.id)}</strong></td>
                <td>${escapeHtml(item.tipo)}</td>
                <td>${escapeHtml(item.detalle)}</td>
                <td style="font-size: 12.5px; color: var(--muted);">${escapeHtml(item.hora)}</td>
                <td><span class="badge badge-warning">${escapeHtml(item.estado)}</span></td>
                <td>
                  <button class="btn-primary btn-sm" data-action="sync-offline-record" data-id="${item.id}">
                    Revisar y confirmar
                  </button>
                </td>
              </tr>
            `)
          })}
        `}
      </div>
    </div>
  `;
};

export const renderC03a = function () {
  const store = getStore();
  const org = store.organizacion || {};
  const totalEntradas = (org.recepcionesHistorial || []).reduce((acc, r) => acc + (r.kgBascula || 0), 0);
  const totalSalidas = (org.salidasHistorial || []).reduce((acc, s) => acc + (s.kg || 0), 0);
  const perdidasKg = org.perdidasKg || 0;
  const bodegaKg = org.bodegaKg || 0;
  const pedidos = org.pedidosList || [];
  const totalPedidosMxn = pedidos.reduce((acc, p) => acc + (p.totalMxn || 0), 0);
  const totalCobradoMxn = pedidos.reduce((acc, p) => acc + (p.cobradoMxn || 0), 0);

  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Reportes · Balance, lotes y operaciones</h2>
          <p style="font-size: 13.5px; color: var(--muted);">Separa volúmenes físicos (entradas, salidas y existencias) de pedidos e importes cobrados (sistema.md §6 C03).</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn-secondary btn-sm" data-action="export-csv">Descargar CSV</button>
          <button class="btn-primary btn-sm" data-action="export-pdf">Descargar PDF</button>
        </div>
      </div>

      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <h3 class="card-title">1. Balance físico de inventario · ${escapeHtml(org.nombre)}</h3>
          <span class="badge badge-success">Entradas = Salidas + Pérdidas + Existencias</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px; font-size: 14px;">
          <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
            <span>Entradas confirmadas del periodo:</span>
            <strong>${totalEntradas.toFixed(2)} kg</strong>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
            <span>Salidas vinculadas a pedidos comerciales:</span>
            <strong>-${totalSalidas.toFixed(2)} kg</strong>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
            <span>Pérdidas documentadas:</span>
            <strong>${perdidasKg.toFixed(2)} kg</strong>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px 0;">
            <span>Existencia física al corte:</span>
            <strong style="color: var(--primary); font-size: 16px;">${bodegaKg.toFixed(2)} kg</strong>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">2. Resumen comercial (Pedidos separados de cobros registrados)</h3>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px; font-size: 14px;">
          <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
            <span>Importe total de pedidos confirmados:</span>
            <strong>$${totalPedidosMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--line);">
            <span>Cobros recibidos registrados:</span>
            <strong style="color: var(--primary);">$${totalCobradoMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px 0;">
            <span>Saldo pendiente por registrar:</span>
            <strong style="color: #694500;">$${Math.max(0, totalPedidosMxn - totalCobradoMxn).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong>
          </div>
        </div>
      </div>
    </div>
  `;
};

export const renderC03b = function () {
  const store = getStore();
  const eventos = store.organizacion?.historialEventos || [];

  return `
    <div>
      <div style="margin-bottom: 20px;">
        <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Historial de eventos y auditoría</h2>
        <p style="font-size: 13.5px; color: var(--muted);">Registro cronológico con fecha, persona, acción, objeto, motivo y comparación antes/después; sin borrar eventos (sistema.md §6 C03).</p>
      </div>

      <div class="card">
        ${tabla({
          columnas: ['Fecha y hora', 'Persona / Rol', 'Acción', 'Objeto / Folio', 'Motivo', 'Antes / Después'],
          filas:
            eventos.length === 0
              ? [
                  `<tr>
                    <td colspan="6" style="text-align: center; padding: 24px; color: var(--muted);">No hay eventos registrados todavía en este periodo.</td>
                  </tr>`
                ]
              : eventos.map(ev => `
                <tr>
                  <td>${escapeHtml(ev.fecha)}</td>
                  <td>${escapeHtml(ev.persona)}</td>
                  <td><strong>${escapeHtml(ev.accion)}</strong></td>
                  <td><span style="font-family: var(--font-mono); font-weight: 700; color: var(--jade-selva);">${escapeHtml(ev.objeto)}</span></td>
                  <td>${escapeHtml(ev.motivo)}</td>
                  <td>${escapeHtml(ev.cambio)}</td>
                </tr>
              `)
        })}
      </div>
    </div>
  `;
};
