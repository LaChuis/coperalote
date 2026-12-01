import { CooperaLote } from '../core/global.js';
import { getStore } from '../data/estado.js';
import { conFolioReservado } from '../data/folioAtomico.js';
import { escapeHtml } from '../core/html.js';
import { ICONS } from '../core/icons.js';
import { showToast } from '../ui/interfaz.js';
import { statCard, statsGrid, tabla, estadoVacio } from '../ui/componentes.js';
import { navigateTo } from '../app/app.js';
import {
  crearPedido,
  despacharPedido,
  registrarCobro
} from '../domain/operations/comercial.js';

/**
 * CooperaLote - Pantallas de Comercialización y Ventas
 * V01: Resumen Comercial (Métricas de Venta y Pedidos Recientes)
 * V02: Cartera de Clientes Comerciales (Directorio de Compradores y Tiendas)
 * V03: Control de Pedidos (Triple Estado Independiente: Pedido, Despacho, Cobro)
 * V04: Levantar Nuevo Pedido Comercial (Comprobación de Disponibilidad)
 * V05: Preparar Despacho Físico de Almacén (Generación de Salida Kardex)
 * V06: Registrar Cobro Recibido (Gestión de Cobranza y Liquidación)
 */


export function recalcPedidoPreview() {
  const qty = parseFloat(document.getElementById('v04Unidades')?.value) || 0;
  const pres = document.getElementById('v04Presentacion')?.value || '0.5';
  const price = parseFloat(document.getElementById('v04PrecioUnit')?.value) || 0;
  const kgPerUnit = parseFloat(pres) || 0.5;
  const totalKg = qty * kgPerUnit;
  const totalMxn = qty * price;

  const eqInput = document.getElementById('v04EquivKg');
  const subInput = document.getElementById('v04Subtotal');
  const sumKg = document.getElementById('v04SummaryKg');
  const sumMxn = document.getElementById('v04SummaryMxn');

  if (eqInput) eqInput.value = `${totalKg.toFixed(2)} kg`;
  if (subInput) subInput.value = `$${totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN`;
  if (sumKg) sumKg.textContent = `${totalKg.toFixed(2)} kg`;
  if (sumMxn) sumMxn.textContent = `$${totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN`;
}

export function submitNuevoPedidoComercial() {
  const cliente = document.getElementById('v04Cliente')?.value || '';
  const fechaEntrega = document.getElementById('v04Fecha')?.value || '';
  const unidades = document.getElementById('v04Unidades')?.value || '0';
  const presSelect = document.getElementById('v04Presentacion');
  const factorPresentacionKg = presSelect?.value || '0.5';
  const presText = presSelect?.options[presSelect.selectedIndex]?.text || 'Frasco de vidrio 500 g';
  const precioUnitario = document.getElementById('v04PrecioUnit')?.value || '0';

  conFolioReservado('pedido', (folioReservado) => {
    const resultado = crearPedido(CooperaLote.domain.repo, {
      cliente,
      fechaEntrega,
      unidades,
      factorPresentacionKg,
      presentacion: presText,
      precioUnitario,
      concepto: 'Miel de abeja',
      folioReservado
    });

    if (!resultado.ok) {
      showToast(resultado.error.mensaje);
      return;
    }

    showToast(
      `¡Pedido ${resultado.valor.folio} creado! ${resultado.valor.kgTotales.toFixed(2)} kg reservados para ${cliente}.`
    );
    navigateTo('V03');
  });
}

export function confirmarDespachoComercial(pedidoId) {
  conFolioReservado('salida', (folioReservado) => continuarDespachoComercial(pedidoId, folioReservado));
}

function continuarDespachoComercial(pedidoId, folioReservado) {
  const resultado = despacharPedido(CooperaLote.domain.repo, { pedidoId, folioReservado });

  if (!resultado.ok) {
    showToast(resultado.error.mensaje);
    navigateTo('V03');
    return;
  }

  showToast(
    `¡Despacho de ${resultado.valor.kg.toFixed(2)} kg confirmado para ${resultado.valor.pedido.id}!`
  );
  navigateTo('V03');
}

export function registrarCobroComercial(pedidoId) {
  const importe = document.getElementById('v06ImporteInput')?.value || '0';
  const resultado = registrarCobro(CooperaLote.domain.repo, { pedidoId, importe });

  if (!resultado.ok) {
    showToast(resultado.error.mensaje);
    return;
  }

  showToast(
    `Cobro de $${resultado.valor.importe.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN acreditado al pedido ${resultado.valor.pedido.id}`
  );
  navigateTo('V03');
}


export const renderV01 = function () {
    const store = getStore();
    const org = store.organizacion || {};
    const pedidos = org.pedidosList || [];
    const porPreparar = pedidos.filter(p => !p.estadoEntrega.startsWith('Entregado')).length;
    const kgPendientes = pedidos.filter(p => !p.estadoEntrega.startsWith('Entregado')).reduce((s, p) => s + (p.kgTotales || 0), 0);
    const totalFacturado = pedidos.reduce((s, p) => s + (p.totalMxn || 0), 0);
    const totalCobrado = pedidos.reduce((s, p) => s + (p.cobradoMxn || 0), 0);
    const porCobrar = Math.max(0, totalFacturado - totalCobrado);

    // Separación para el pipeline visual de ventas
    const pedidosPorPreparar = pedidos.filter(p => p.estadoEntrega === 'Sin preparar' || p.estadoEntrega === 'En preparación');
    const pedidosEnRuta = pedidos.filter(p => p.estadoEntrega.startsWith('Enviado') || p.estadoEntrega.startsWith('En camino'));
    const pedidosPorCobrar = pedidos.filter(p => !p.estadoCobro.startsWith('Liquidado'));

    return `
      <div>
        <!-- Cabecera de Comercialización y Ventas (Paleta Miel Tostada & Financiera) -->
        <div id="v01HeaderConsole" style="background: linear-gradient(135deg, #3A2004 0%, #5E390A 50%, #201101 100%); border: 1.5px solid #8C5311; border-radius: 16px; padding: 22px 24px; color: #FFFFFF; margin-bottom: 22px; box-shadow: 0 8px 28px rgba(58, 32, 4, 0.35);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <span style="background: #E5C365; color: #3A2004; border-radius: 980px; padding: 2px 10px; font-size: 11px; font-weight: 800; letter-spacing: 0.05em;">
                  💼 MESA COMERCIAL · CONTRATOS MAYORISTAS
                </span>
                <span style="font-size: 12px; color: rgba(255,255,255,0.85); font-family: var(--font-mono);">· Facturación en moneda nacional</span>
              </div>
              <h2 style="font-family: var(--font-display); font-size: 26px; font-weight: 800; margin: 0; color: #FFFDF9;">
                Ventas y Despachos · ${escapeHtml(org.nombre)}
              </h2>
              <p style="margin: 4px 0 0 0; font-size: 13.5px; color: rgba(255,255,255,0.88);">
                Cartera de clientes, contratos a granel, salidas de almacén y liquidación de pagos.
              </p>
            </div>
            <button class="btn-primary" data-action="navigate-to" data-target="V04" style="background: #E08700; color: #FFFFFF; font-weight: 800; border: none; border-radius: 10px; height: 42px; padding: 0 18px; box-shadow: 0 4px 14px rgba(224, 135, 0, 0.4);">
              + Nuevo Pedido Comercial
            </button>
          </div>
        </div>

        <!-- Tira de Saldos Financieros y Volumen ($ MXN y kg) -->
        <div id="v01SaldosFinancieros" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 22px;">
          <!-- Cobros por registrar -->
          <div style="background: #FFFFFF; border: 2.5px solid #E08700; border-radius: 12px; padding: 18px 20px; box-shadow: 0 4px 16px rgba(224,135,0,0.12);">
            <div style="font-size: 11.5px; font-weight: 800; color: #8A5800; text-transform: uppercase;">Por cobrar (Saldo pendiente)</div>
            <div style="font-family: var(--font-display); font-size: 28px; font-weight: 800; color: #8A5800; margin-top: 4px;">
              $${porCobrar.toLocaleString('es-MX', { minimumFractionDigits: 2 })} <span style="font-size: 13px; font-weight: 600;">MXN</span>
            </div>
            <div style="font-size: 12px; color: #52635D; margin-top: 4px;">${pedidosPorCobrar.length} pedido(s) con saldo pendiente</div>
          </div>

          <!-- Total cobrado -->
          <div style="background: #F8FAF9; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 18px 20px;">
            <div style="font-size: 11.5px; font-weight: 700; color: #52635D; text-transform: uppercase;">Total cobrado y acreditado</div>
            <div style="font-family: var(--font-display); font-size: 28px; font-weight: 800; color: #0F3D30; margin-top: 4px;">
              $${totalCobrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })} <span style="font-size: 13px; font-weight: 600;">MXN</span>
            </div>
            <div style="font-size: 12px; color: #52635D; margin-top: 4px;">De $${totalFacturado.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN contratados</div>
          </div>

          <!-- Kilos por despachar -->
          <div style="background: #F8FAF9; border: 1.5px solid #D9DED8; border-radius: 12px; padding: 18px 20px;">
            <div style="font-size: 11.5px; font-weight: 700; color: #52635D; text-transform: uppercase;">Volumen comprometido</div>
            <div style="font-family: var(--font-display); font-size: 28px; font-weight: 800; color: #0F3D30; margin-top: 4px;">
              ${kgPendientes.toFixed(2)} <span style="font-size: 13px; font-weight: 600;">kg</span>
            </div>
            <div style="font-size: 12px; color: #52635D; margin-top: 4px;">${porPreparar} pedido(s) en espera de salida</div>
          </div>
        </div>

        <!-- Pipeline Visual de Pedidos (3 Columnas Operativas) -->
        <div id="v01PipelineVentas" style="margin-bottom: 22px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h3 style="font-size: 17px; font-weight: 800; color: #163C35; margin: 0;">Flujo de pedidos y cobranza</h3>
            <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="V03">Ver lista completa →</button>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            <!-- Columna 1: Por Preparar -->
            <div class="card" style="padding: 16px; background: #FAF9F5; border-color: #E8E5DD;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1.5px solid #E8E5DD; padding-bottom: 8px;">
                <div style="font-weight: 800; font-size: 13.5px; color: #163C35;">1. En Almacén / Preparación</div>
                <span class="badge badge-neutral">${pedidosPorPreparar.length}</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${pedidosPorPreparar.map(p => `
                  <div style="background: #FFFFFF; border: 1px solid #D9DED8; border-radius: 8px; padding: 12px;">
                    <div style="display: flex; justify-content: space-between;">
                      <strong style="color: #0F3D30; font-size: 13px;">${escapeHtml(p.id)}</strong>
                      <span style="font-weight: 700; font-size: 12px; color: #8A5800;">${p.kgTotales.toFixed(2)} kg</span>
                    </div>
                    <div style="font-size: 12px; color: #52635D; margin-top: 2px;">${escapeHtml(p.cliente)}</div>
                    <div style="margin-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-size: 11px; color: #52635D;">Entrega: ${escapeHtml(p.fechaEntrega || 'Inmediata')}</span>
                      <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="V05" style="padding: 2px 8px; font-size: 11px;">Despachar</button>
                    </div>
                  </div>
                `).join('')}
                ${pedidosPorPreparar.length === 0 ? '<div style="color: #64748B; font-size: 12.5px; text-align: center; padding: 16px 0;">Sin pedidos por preparar</div>' : ''}
              </div>
            </div>

            <!-- Columna 2: Por Cobrar -->
            <div class="card" style="padding: 16px; background: #FAF9F5; border-color: #E8E5DD;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1.5px solid #E8E5DD; padding-bottom: 8px;">
                <div style="font-weight: 800; font-size: 13.5px; color: #8A5800;">2. Saldo Pendiente de Cobro</div>
                <span class="badge badge-warning">${pedidosPorCobrar.length}</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${pedidosPorCobrar.map(p => `
                  <div style="background: #FFFFFF; border: 1px solid #D9DED8; border-radius: 8px; padding: 12px;">
                    <div style="display: flex; justify-content: space-between;">
                      <strong style="color: #0F3D30; font-size: 13px;">${escapeHtml(p.id)}</strong>
                      <span style="font-weight: 700; font-size: 12px; color: #8A5800;">$${(p.totalMxn - (p.cobradoMxn || 0)).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                    </div>
                    <div style="font-size: 12px; color: #52635D; margin-top: 2px;">${escapeHtml(p.cliente)}</div>
                    <div style="margin-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-size: 11px; color: #52635D;">Cobrado: $${(p.cobradoMxn || 0).toLocaleString('es-MX')} MXN</span>
                      <button class="btn-primary btn-sm" data-action="navigate-to" data-target="V06" style="padding: 2px 8px; font-size: 11px; background: #E08700; color: #FFFFFF;">Cobrar</button>
                    </div>
                  </div>
                `).join('')}
                ${pedidosPorCobrar.length === 0 ? '<div style="color: #64748B; font-size: 12.5px; text-align: center; padding: 16px 0;">Todos los pedidos están liquidados</div>' : ''}
              </div>
            </div>

            <!-- Columna 3: Clientes Comerciales -->
            <div class="card" style="padding: 16px; background: #FAF9F5; border-color: #E8E5DD;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1.5px solid #E8E5DD; padding-bottom: 8px;">
                <div style="font-weight: 800; font-size: 13.5px; color: #0F3D30;">3. Cartera de Compradores</div>
                <button class="btn-secondary btn-sm" data-action="open-new-client" style="padding: 2px 8px; font-size: 11px;">+ Cliente</button>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${(org.clientesList || []).slice(0, 3).map(c => `
                  <div style="background: #FFFFFF; border: 1px solid #D9DED8; border-radius: 8px; padding: 12px;">
                    <div style="font-weight: 750; font-size: 13px; color: #163C35;">${escapeHtml(c.nombre)}</div>
                    <div style="font-size: 11.5px; color: #52635D;">Tipo: ${escapeHtml(c.tipo || 'Comprador')} · ${escapeHtml(c.ubicacion || 'Mérida, Yucatán')}</div>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>
        </div>

        <!-- Tabla de Pedidos Recientes -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Historial de pedidos en campaña (${pedidos.length})</h3>
            <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="V03">Ver pedidos →</button>
          </div>
          ${pedidos.length === 0 ? `
            <div style="text-align: center; padding: 36px 20px; color: var(--muted);">
              <p style="margin: 0 0 14px 0;">Aún no hay pedidos comerciales registrados en esta campaña.</p>
              <button class="btn-primary btn-sm" data-action="navigate-to" data-target="V04">+ Levantar primer pedido comercial</button>
            </div>
          ` : `
            ${tabla({
              columnas: [
                'Folio',
                'Cliente',
                'Volumen / Detalle',
                'Total',
                'Estado Pedido',
                'Estado Entrega',
                'Estado Cobro'
              ],
              filas: pedidos.map(p => `
                <tr>
                  <td><strong>${escapeHtml(p.id)}</strong></td>
                  <td>${escapeHtml(p.cliente)}</td>
                  <td>${p.unidades} × ${escapeHtml(p.presentacion)} (${p.kgTotales.toFixed(2)} kg)</td>
                  <td><strong>$${p.totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong></td>
                  <td><span class="badge badge-success">${escapeHtml(p.estadoPedido)}</span></td>
                  <td><span class="badge ${p.estadoEntrega.startsWith('Entregado') ? 'badge-success' : 'badge-warning'}">${escapeHtml(p.estadoEntrega)}</span></td>
                  <td><span class="badge ${p.estadoCobro.startsWith('Liquidado') ? 'badge-success' : 'badge-warning'}">${escapeHtml(p.estadoCobro)}</span></td>
                </tr>
              `)
            })}
          `}
        </div>
      </div>
    `;
  };

export const renderV02 = function () {
    const store = getStore();
    const clientes = store.organizacion.clientesList || [];

    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Cartera de Clientes Comerciales</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Directorio de compradores, tiendas gourmet y contratos vigentes.</p>
          </div>
          <button class="btn-primary" data-action="open-new-client">+ Registrar Cliente</button>
        </div>

        <div class="card">
          ${clientes.length === 0 ? `
            <div style="text-align: center; padding: 36px 16px;">
              <div style="margin-bottom: 12px; color: var(--muted);">${ICONS.handshake}</div>
              <h3 style="font-size: 16px; font-weight: 750; color: var(--ink); margin-bottom: 6px;">No hay clientes en el catálogo</h3>
              <p style="font-size: 13px; color: var(--muted); max-width: 420px; margin: 0 auto 16px;">
                Registra envasadores, mayoristas o tiendas gourmet para vincular contratos y generar pedidos.
              </p>
              <button class="btn-primary btn-sm" data-action="open-new-client">+ Registrar primer cliente</button>
            </div>
          ` : `
            ${tabla({
              columnas: [
                'Cliente / Razón Social',
                'Tipo',
                'Contacto Principal',
                'Ciudad',
                'Pedidos Activos',
                'Saldo por Cobrar'
              ],
              filas: clientes.map(cli => `
                <tr>
                  <td>
                    <strong>${escapeHtml(cli.nombre)}</strong>
                    <div style="font-size: 11px; font-family: var(--font-mono); color: var(--muted);">${escapeHtml(cli.id)}</div>
                  </td>
                  <td><span class="badge badge-info">${escapeHtml(cli.tipo)}</span></td>
                  <td>${escapeHtml(cli.contacto)}</td>
                  <td>${escapeHtml(cli.ciudad)}</td>
                  <td>
                    ${cli.pedidosActivos > 0
                      ? `<span class="badge badge-warning">${cli.pedidosActivos} activos</span>`
                      : '<span style="color: var(--muted); font-size: 12.5px;">0 activos</span>'}
                  </td>
                  <td>
                    ${cli.saldoPorCobrar > 0
                      ? `<strong style="color: var(--accent);">$${cli.saldoPorCobrar.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong>`
                      : '<span style="color: var(--muted); font-size: 12.5px;">$0.00 MXN</span>'}
                  </td>
                </tr>
              `)
            })}
          `}
        </div>
      </div>
    `;
  };

export const renderV03 = function () {
    const store = getStore();
    const pedidos = store.organizacion.pedidosList || [];
    const salidasPorPedido = new Map(
      (store.organizacion.salidasHistorial || []).map(salida => [salida.pedidoId, salida])
    );

    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Control de Pedidos Comerciales</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Tres estados independientes: Pedido, Entrega de inventario y Cobro.</p>
          </div>
          <button class="btn-primary" data-action="navigate-to" data-target="V04">+ Nuevo Pedido</button>
        </div>

        ${pedidos.length === 0 ? `
          ${estadoVacio({
            titulo: 'No hay pedidos comerciales activos',
            estiloTitulo: 'font-size: 17px; font-weight: 800; color: var(--ink); margin-bottom: 8px;',
            mensaje:
              'Crea un pedido seleccionando un cliente de la cartera y reservando kilogramos disponibles en bodega.',
            accionHtml:
              '<button class="btn-primary" data-action="navigate-to" data-target="V04">+ Crear primer pedido</button>'
          })}
        ` : pedidos.map(ped => {
          const restaCobrar = Math.max(0, ped.totalMxn - ped.cobradoMxn);
          return `
            <div class="card" style="margin-bottom: 20px;">
              <div class="card-header" style="flex-wrap: wrap; gap: 10px;">
                <div>
                  <span class="view-code-tag">${escapeHtml(ped.id)}</span>
                  <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">${escapeHtml(ped.cliente)}</span>
                </div>
                <div style="display: flex; gap: 8px;">
                  <button class="btn-secondary btn-sm" data-action="navigate-to" data-target="V05">${ICONS.package} Despacho</button>
                  <button class="btn-primary btn-sm" data-action="navigate-to" data-target="V06">${ICONS.dollar} Registrar Cobro</button>
                </div>
              </div>

              <div style="margin: 14px 0;">
                ${tabla({
                  envuelta: false,
                  columnas: ['Concepto', 'Presentación', 'Equivalencia en kg', 'Precio Unitario', 'Subtotal'],
                  filas: [
                    `<tr>
                      <td><strong>${escapeHtml(ped.concepto)}</strong></td>
                      <td>${ped.unidades} × ${escapeHtml(ped.presentacion)}</td>
                      <td><strong>${ped.kgTotales.toFixed(2)} kg</strong> netos</td>
                      <td>$${ped.precioUnitario.toFixed(2)} MXN</td>
                      <td><strong>$${ped.totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong></td>
                    </tr>`
                  ]
                })}
              </div>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-top: 14px;">
                <div>
                  <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">1. Estado de Pedido</div>
                  <div style="margin-top: 4px;"><span class="badge badge-success">${escapeHtml(ped.estadoPedido)}</span></div>
                  <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Entrega pactada: ${escapeHtml(ped.fechaEntrega)}</div>
                </div>

                <div>
                  <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">2. Estado de Entrega Física</div>
                  <div style="margin-top: 4px;"><span class="badge ${ped.estadoEntrega.startsWith('Entregado') ? 'badge-success' : 'badge-warning'}">${escapeHtml(ped.estadoEntrega)}</span></div>
                  <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Volumen: ${ped.kgTotales.toFixed(2)} kg</div>
                  ${salidasPorPedido.has(ped.id) ? `<div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Folio de salida: <strong>${escapeHtml(salidasPorPedido.get(ped.id).id)}</strong></div>` : ''}
                </div>

                <div>
                  <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">3. Estado de Cobro</div>
                  <div style="margin-top: 4px;"><span class="badge ${restaCobrar <= 0.01 ? 'badge-success' : 'badge-warning'}">${escapeHtml(ped.estadoCobro)}</span></div>
                  <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Resta cobrar: $${restaCobrar.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

export const renderV04 = function (variant) {
    const store = getStore();
    const org = store.organizacion || {};
    const clientes = org.clientesList || [];
    const dispKg = Math.max(0, (org.bodegaKg || 0) - (org.comprometidoKg || 0));
    const isConflict = variant === 'conflicto';

    return `
      <div>
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Crear Pedido Comercial</h2>
          <p style="font-size: 13.5px; color: var(--muted);">Captura líneas, comprueba disponibilidad real en bodega y reserva existencias.</p>
        </div>

        ${isConflict ? `
          <div class="notice-box notice-warning">
            <span class="icon-inline">${ICONS.alert}</span>
            <div>
              <strong>Disponibilidad cambiante durante la captura</strong>
              <p>Revisa los kilogramos disponibles en bodega antes de confirmar.</p>
            </div>
          </div>
        ` : ''}

        <div class="card">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
            <div class="form-group">
              <label class="form-label">Cliente <span class="req">*</span></label>
              <select id="v04Cliente" class="form-control">
                ${clientes.map(c => `<option value="${escapeHtml(c.nombre)}">${escapeHtml(c.nombre)} (${escapeHtml(c.ciudad)})</option>`).join('')}
                <option value="Distribuidora Miel del Sureste">Distribuidora Miel del Sureste (Cancún)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Fecha comprometida de entrega <span class="req">*</span></label>
              <input type="date" id="v04Fecha" class="form-control" value="2026-11-30">
            </div>

            <div class="form-group">
              <label class="form-label">Disponible en bodega para venta</label>
              <input type="text" class="form-control" value="${dispKg.toFixed(2)} kg de Miel Multiflora" readonly style="background: var(--surface-alt); font-weight: 700; color: var(--jade-selva);">
            </div>
          </div>

          <!-- Líneas del Pedido -->
          <div style="background: var(--surface-alt); padding: 16px; border-radius: var(--radius); margin-bottom: 20px;">
            <h4 style="font-size: 14px; font-weight: 750; color: var(--ink); margin-bottom: 12px;">Línea 1 · Presentación solicitada</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
              <div>
                <label class="form-label">Cantidad (unidades)</label>
                <input type="number" id="v04Unidades" class="form-control" value="20" min="1" data-action="recalc-pedido-preview">
              </div>
              <div>
                <label class="form-label">Presentación</label>
                <select id="v04Presentacion" class="form-control" data-action="recalc-pedido-preview">
                  <option value="0.5" selected>Frasco de vidrio 500 g</option>
                  <option value="1">Frasco de vidrio 1 kg</option>
                  <option value="25">Cubeta grado alimenticio 25 kg</option>
                </select>
              </div>
              <div>
                <label class="form-label">Equivalencia automática</label>
                <input type="text" id="v04EquivKg" class="form-control" value="10.00 kg" readonly style="background: var(--surface); font-weight: 700;">
              </div>
              <div>
                <label class="form-label">Precio unitario (MXN)</label>
                <input type="number" id="v04PrecioUnit" class="form-control" value="95.00" step="0.50" data-action="recalc-pedido-preview">
              </div>
              <div>
                <label class="form-label">Subtotal</label>
                <input type="text" id="v04Subtotal" class="form-control" value="$1,900.00 MXN" readonly style="background: var(--surface); font-weight: 800; color: var(--primary);">
              </div>
            </div>
          </div>

          <!-- Resumen Final -->
          <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 16px; border-top: 1px solid var(--line); flex-wrap: wrap; gap: 12px;">
            <div>
              <span style="font-size: 14px; color: var(--muted);">Total a reservar: <strong id="v04SummaryKg">10.00 kg</strong> | Total del pedido:</span>
              <span id="v04SummaryMxn" style="font-size: 22px; font-weight: 850; color: var(--ink); margin-left: 8px;">$1,900.00 MXN</span>
            </div>
            <div style="display: flex; gap: 10px;">
              <button class="btn-secondary" type="button" data-action="navigate-to" data-target="V01">Cancelar</button>
              <button class="btn-primary" type="button" data-action="new-pedido">
                Confirmar y Reservar Pedido
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  };

export const renderV05 = function () {
    const store = getStore();
    const org = store.organizacion || {};
    const ped = (org.pedidosList || []).find(p => !p.estadoEntrega.startsWith('Entregado')) || (org.pedidosList || [])[0];
    const bodegaActual = org.bodegaKg || 0;

    if (!ped) {
      return `
        ${estadoVacio({
          titulo: 'No hay pedidos pendientes de despacho',
          estiloTitulo: 'font-size: 18px; font-weight: 800; color: var(--ink);',
          estiloMensaje: 'font-size: 13.5px; color: var(--muted); margin: 8px auto 18px;',
          mensaje:
            'Levanta primero un pedido comercial en V04 para generar su orden de salida de almacén.',
          accionHtml:
            '<button class="btn-primary" data-action="navigate-to" data-target="V04">+ Crear pedido comercial</button>'
        })}
      `;
    }

    const saldoResultante = Math.max(0, bodegaActual - ped.kgTotales);
    const loteOrigen = (org.lotesList || [])[0];
    const salida = (org.salidasHistorial || []).find(s => s.pedidoId === ped.id);

    return `
      <div>
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Preparar Entrega y Despacho de Pedido</h2>
          <p style="font-size: 13.5px; color: var(--muted);">Genera una salida vinculada en Kardex y descuenta del inventario físico en bodega.</p>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Salida de almacén para ${escapeHtml(ped.id)}</h3>
            <span class="badge badge-primary">${escapeHtml(ped.cliente)}</span>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
            <div class="form-group">
              <label class="form-label">Lote asignado</label>
              <input type="text" class="form-control" value="${escapeHtml(loteOrigen?.id || 'LOT-0001')} (${escapeHtml(org.nombre)})" readonly style="background: var(--surface-alt); font-weight: 700;">
            </div>

            <div class="form-group">
              <label class="form-label">Cantidad a despachar</label>
              <input type="text" class="form-control" value="${ped.unidades} × ${escapeHtml(ped.presentacion)} (${ped.kgTotales.toFixed(2)} kg)" readonly style="background: var(--surface-alt); font-weight: 700;">
            </div>

            <div class="form-group">
              <label class="form-label">Impacto en existencia física</label>
              <input type="text" class="form-control" value="${bodegaActual.toFixed(2)} kg → ${saldoResultante.toFixed(2)} kg" readonly style="background: var(--surface-alt); font-weight: 800; color: var(--jade-selva);">
            </div>
          </div>

          <div style="background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-bottom: 20px; font-size: 13px; color: var(--muted);">
            Al confirmar, el inventario en Kardex (O05) registrará la salida comercial vinculada a <strong>${escapeHtml(ped.id)}</strong>.
          </div>

          ${salida ? `
            <div class="notice-box notice-info" style="margin: 0 0 20px; padding: 12px;">
              <p style="font-size: 13px; margin: 0; color: #163C35;">
                Este pedido ya fue despachado. Folio de salida: <strong>${escapeHtml(salida.id)}</strong> · ${salida.kg.toFixed(2)} kg · ${escapeHtml(salida.loteId || '')}
              </p>
            </div>
          ` : ''}

          <div style="display: flex; justify-content: flex-end; gap: 10px;">
            <button class="btn-secondary" data-action="navigate-to" data-target="V03">Volver a pedidos</button>
            <button class="btn-primary" data-action="confirm-despacho" data-id="${escapeHtml(ped.id)}" ${salida ? 'disabled' : ''}>
              ${salida ? 'Despacho ya registrado' : 'Confirmar Salida y Generar Remisión'}
            </button>
          </div>
        </div>
      </div>
    `;
  };

export const renderV06 = function () {
    const store = getStore();
    const org = store.organizacion || {};
    const ped = (org.pedidosList || []).find(p => (p.totalMxn - p.cobradoMxn) > 0.01) || (org.pedidosList || [])[0];

    if (!ped) {
      return `
        ${estadoVacio({
          titulo: 'No hay cobros pendientes',
          estiloTitulo: 'font-size: 18px; font-weight: 800; color: var(--ink);',
          estiloMensaje: 'font-size: 13.5px; color: var(--muted); margin: 8px auto 18px;',
          mensaje:
            'Todos los pedidos actuales se encuentran liquidados o no hay pedidos registrados.',
          accionHtml: '<button class="btn-primary" data-action="navigate-to" data-target="V03">Ver pedidos</button>'
        })}
      `;
    }

    const saldoPendiente = Math.max(0, ped.totalMxn - ped.cobradoMxn);

    return `
      <div>
        <div style="margin-bottom: 20px;">
          <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Registrar Cobro Recibido</h2>
          <p style="font-size: 13.5px; color: var(--muted);">Acredita pagos de clientes al saldo pendiente del pedido.</p>
        </div>

        <div class="card" style="max-width: 700px;">
          <div class="card-header">
            <div>
              <span class="view-code-tag">${escapeHtml(ped.id)}</span>
              <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">${escapeHtml(ped.cliente)}</span>
            </div>
            <span class="badge ${saldoPendiente > 0 ? 'badge-warning' : 'badge-success'}">${saldoPendiente > 0 ? 'Saldo pendiente' : 'Liquidado'}</span>
          </div>

          <!-- Resumen de Cuentas del Pedido -->
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-bottom: 20px; text-align: center;">
            <div>
              <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Total Pedido</div>
              <div style="font-size: 18px; font-weight: 850; color: var(--ink);">$${ped.totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
            </div>
            <div>
              <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Cobrado Antes</div>
              <div style="font-size: 18px; font-weight: 850; color: var(--primary);">$${ped.cobradoMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
            </div>
            <div>
              <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Saldo por Cobrar</div>
              <div style="font-size: 18px; font-weight: 850; color: var(--accent);">$${saldoPendiente.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
            </div>
          </div>

          <!-- Formulario de Cobro -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
            <div class="form-group">
              <label class="form-label">Importe a registrar (MXN) <span class="req">*</span></label>
              <input type="number" id="v06ImporteInput" class="form-control" value="${saldoPendiente.toFixed(2)}" step="0.50" style="font-size: 16px; font-weight: 700;">
            </div>

            <div class="form-group">
              <label class="form-label">Medio de pago declarado <span class="req">*</span></label>
              <select class="form-control">
                <option selected>Transferencia Electrónica SPEI</option>
                <option>Efectivo recibido en caja</option>
                <option>Depósito bancario</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Fecha del cobro</label>
              <input type="date" class="form-control" value="2026-11-28">
            </div>

            <div class="form-group">
              <label class="form-label">Referencia / Folio bancario</label>
              <input type="text" class="form-control" value="SPEI-77491209">
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line);">
            <button class="btn-secondary" data-action="navigate-to" data-target="V03">Cancelar</button>
            <button class="btn-primary" ${saldoPendiente <= 0 ? 'disabled' : ''} data-action="register-payment" data-id="${escapeHtml(ped.id)}">
              Confirmar y Acreditar Cobro
            </button>
          </div>
        </div>
      </div>
    `;
  };
