/**
 * CooperaLote - Pantallas de Comercialización y Ventas
 * V01: Resumen Comercial (Métricas de Venta y Pedidos Recientes)
 * V02: Cartera de Clientes Comerciales (Directorio de Compradores y Tiendas)
 * V03: Control de Pedidos (Triple Estado Independiente: Pedido, Despacho, Cobro)
 * V04: Levantar Nuevo Pedido Comercial (Comprobación de Disponibilidad)
 * V05: Preparar Despacho Físico de Almacén (Generación de Salida Kardex)
 * V06: Registrar Cobro Recibido (Gestión de Cobranza y Liquidación)
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};
  CooperaLote.SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS || {};

  const getStore = () => CooperaLote.getStore();
  const saveStore = (s) => CooperaLote.saveStore(s);
  const generateFolio = (t) => CooperaLote.generateFolio(t);
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const ICONS = CooperaLote.ICONS;

  function recalcPedidoPreview() {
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

  function submitNuevoPedidoComercial() {
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.crearPedido === 'function') {
      const cliente = document.getElementById('v04Cliente')?.value || '';
      const fechaEntrega = document.getElementById('v04Fecha')?.value || '';
      const unidades = document.getElementById('v04Unidades')?.value || '0';
      const presSelect = document.getElementById('v04Presentacion');
      const factorPresentacionKg = presSelect?.value || '0.5';
      const presText = presSelect?.options[presSelect.selectedIndex]?.text || 'Frasco de vidrio 500 g';
      const precioUnitario = document.getElementById('v04PrecioUnit')?.value || '0';

      const resultado = dominio.crearPedido(dominio.repo, {
        cliente,
        fechaEntrega,
        unidades,
        factorPresentacionKg,
        presentacion: presText,
        precioUnitario,
        concepto: 'Miel de abeja'
      });

      if (!resultado.ok) {
        CooperaLote.showToast?.(resultado.error.mensaje);
        return;
      }

      CooperaLote.showToast?.(
        `¡Pedido ${resultado.valor.folio} creado! ${resultado.valor.kgTotales.toFixed(2)} kg reservados para ${cliente}.`
      );
      CooperaLote.navigateTo?.('V03');
      return;
    }

    const store = getStore();
    const org = store.organizacion;
    const cliente = document.getElementById('v04Cliente')?.value || 'Boutique Orgánica Peninsular';
    const fechaEntrega = document.getElementById('v04Fecha')?.value || '2026-11-30';
    const unidades = parseInt(document.getElementById('v04Unidades')?.value, 10) || 0;
    const presSelect = document.getElementById('v04Presentacion');
    const presFactor = parseFloat(presSelect?.value) || 0.5;
    const presText = presSelect?.options[presSelect.selectedIndex]?.text || 'Frasco de vidrio 500 g';
    const precioUnit = parseFloat(document.getElementById('v04PrecioUnit')?.value) || 90;

    const kgTotales = unidades * presFactor;
    const totalMxn = unidades * precioUnit;
    const disp = Math.max(0, (org.bodegaKg || 0) - (org.comprometidoKg || 0));

    if (unidades <= 0 || kgTotales <= 0) {
      CooperaLote.showToast?.('Ingresa una cantidad de unidades mayor a 0');
      return;
    }
    if (kgTotales > disp) {
      CooperaLote.showToast?.(`Existencia insuficiente en bodega (${disp.toFixed(2)} kg disponibles)`);
      return;
    }

    const newFolio = generateFolio('pedido');
    if (!org.pedidosList) org.pedidosList = [];
    org.pedidosList.unshift({
      id: newFolio,
      cliente,
      fechaEntrega,
      concepto: 'Miel Multiflora de Selva Maya',
      presentacion: presText,
      unidades,
      kgTotales,
      precioUnitario: precioUnit,
      totalMxn,
      cobradoMxn: 0.00,
      estadoPedido: 'Confirmado',
      estadoEntrega: 'Pendiente de despacho',
      estadoCobro: 'Pendiente ($0.00)'
    });
    org.comprometidoKg = (org.comprometidoKg || 0) + kgTotales;
    saveStore(store);
    CooperaLote.showToast?.(`¡Pedido ${newFolio} creado! ${kgTotales.toFixed(2)} kg reservados para ${cliente}.`);
    CooperaLote.navigateTo?.('V03');
  }

  function confirmarDespachoComercial(pedidoId) {
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.despacharPedido === 'function') {
      const resultado = dominio.despacharPedido(dominio.repo, { pedidoId: pedidoId });

      if (!resultado.ok) {
        CooperaLote.showToast?.(resultado.error.mensaje);
        CooperaLote.navigateTo?.('V03');
        return;
      }

      CooperaLote.showToast?.(
        `¡Despacho de ${resultado.valor.kg.toFixed(2)} kg confirmado para ${resultado.valor.pedido.id}!`
      );
      CooperaLote.navigateTo?.('V03');
      return;
    }

    const store = getStore();
    const org = store.organizacion;
    const ped = (org.pedidosList || []).find(p => p.id === pedidoId) || (org.pedidosList || [])[0];
    if (!ped) {
      CooperaLote.showToast?.('No hay pedido pendiente para despachar');
      return;
    }
    if (ped.estadoEntrega.startsWith('Entregado')) {
      CooperaLote.showToast?.(`El pedido ${ped.id} ya fue despachado de almacén`);
      CooperaLote.navigateTo?.('V03');
      return;
    }
    org.bodegaKg = Math.max(0, (org.bodegaKg || 0) - ped.kgTotales);
    org.comprometidoKg = Math.max(0, (org.comprometidoKg || 0) - ped.kgTotales);
    ped.estadoEntrega = `Entregado (${ped.kgTotales.toFixed(2)} kg)`;

    if (!org.salidasHistorial) org.salidasHistorial = [];
    org.salidasHistorial.unshift({
      id: `SAL-2026-${String(org.salidasHistorial.length + 1).padStart(3, '0')}`,
      pedidoId: ped.id,
      cliente: ped.cliente,
      fecha: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
      kg: ped.kgTotales,
      detalle: `${ped.unidades} × ${ped.presentacion} · Lote LOT-2026-MAYA-001`
    });

    saveStore(store);
    CooperaLote.showToast?.(`¡Despacho de ${ped.kgTotales.toFixed(2)} kg confirmado para ${ped.id}!`);
    CooperaLote.navigateTo?.('V03');
  }

  function registrarCobroComercial(pedidoId) {
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.registrarCobro === 'function') {
      const importe = document.getElementById('v06ImporteInput')?.value || '0';
      const resultado = dominio.registrarCobro(dominio.repo, { pedidoId: pedidoId, importe });

      if (!resultado.ok) {
        CooperaLote.showToast?.(resultado.error.mensaje);
        return;
      }

      CooperaLote.showToast?.(
        `Cobro de $${resultado.valor.importe.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN acreditado al pedido ${resultado.valor.pedido.id}`
      );
      CooperaLote.navigateTo?.('V03');
      return;
    }

    const store = getStore();
    const org = store.organizacion;
    const ped = (org.pedidosList || []).find(p => p.id === pedidoId) || (org.pedidosList || [])[0];
    if (!ped) {
      CooperaLote.showToast?.('No se encontró el pedido para registrar cobro');
      return;
    }
    const importe = parseFloat(document.getElementById('v06ImporteInput')?.value) || 0;
    const saldoPendiente = Math.max(0, ped.totalMxn - ped.cobradoMxn);

    if (importe <= 0) {
      CooperaLote.showToast?.('Ingresa un importe válido mayor a $0.00 MXN');
      return;
    }
    if (importe > saldoPendiente + 0.01) {
      CooperaLote.showToast?.(`El importe ($${importe.toFixed(2)}) supera el saldo por cobrar ($${saldoPendiente.toFixed(2)})`);
      return;
    }

    ped.cobradoMxn += importe;
    const nuevoSaldo = Math.max(0, ped.totalMxn - ped.cobradoMxn);
    ped.estadoCobro = nuevoSaldo <= 0.01
      ? 'Liquidado 100%'
      : `Parcial ($${ped.cobradoMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })})`;

    saveStore(store);
    CooperaLote.showToast?.(`Cobro de $${importe.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN acreditado al pedido ${ped.id}`);
    CooperaLote.navigateTo?.('V03');
  }

  CooperaLote.recalcPedidoPreview = recalcPedidoPreview;
  CooperaLote.submitNuevoPedidoComercial = submitNuevoPedidoComercial;
  CooperaLote.confirmarDespachoComercial = confirmarDespachoComercial;
  CooperaLote.registrarCobroComercial = registrarCobroComercial;

CooperaLote.SCREEN_RENDERERS['V01'] = function () {
      const store = getStore();
      const org = store.organizacion || {};
      const pedidos = org.pedidosList || [];
      const porPreparar = pedidos.filter(p => !p.estadoEntrega.startsWith('Entregado')).length;
      const kgPendientes = pedidos.filter(p => !p.estadoEntrega.startsWith('Entregado')).reduce((s, p) => s + (p.kgTotales || 0), 0);
      const totalFacturado = pedidos.reduce((s, p) => s + (p.totalMxn || 0), 0);
      const totalCobrado = pedidos.reduce((s, p) => s + (p.cobradoMxn || 0), 0);
      const porCobrar = Math.max(0, totalFacturado - totalCobrado);

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">Resumen Comercial · ${escapeHtml(org.nombre)}</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Seguimiento en vivo de pedidos, despachos de almacén y cobranza.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">
              + Nuevo Pedido Comercial
            </button>
          </div>

          <!-- Métricas Comerciales Reactivas -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Pedidos por despachar</div>
              <div class="stat-value">${porPreparar} <span class="unit">activos</span></div>
              <div class="stat-sub">${porPreparar === 0 ? 'Despachos al día' : 'Pendientes de almacén'}</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Volumen comprometido</div>
              <div class="stat-value">${kgPendientes.toFixed(2)} <span class="unit">kg</span></div>
              <div class="stat-sub">En espera de salida física</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Cobros por registrar</div>
              <div class="stat-value" style="color: var(--accent);">$${porCobrar.toLocaleString('es-MX', { minimumFractionDigits: 2 })} <span class="unit">MXN</span></div>
              <div class="stat-sub">Saldo pendiente de clientes</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Ventas confirmadas</div>
              <div class="stat-value">$${totalFacturado.toLocaleString('es-MX', { minimumFractionDigits: 2 })} <span class="unit">MXN</span></div>
              <div class="stat-sub">$${totalCobrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN cobrados</div>
            </div>
          </div>

          <!-- Pedidos Recientes -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Pedidos recientes en curso (${pedidos.length})</h3>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('V03');">Administrar pedidos →</button>
            </div>
            ${pedidos.length === 0 ? `
              <div style="text-align: center; padding: 36px 20px; color: var(--muted);">
                <p style="margin: 0 0 14px 0;">Aún no hay pedidos comerciales registrados en esta campaña.</p>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('V04');">+ Levantar primer pedido comercial</button>
              </div>
            ` : `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Folio</th>
                      <th>Cliente</th>
                      <th>Volumen / Detalle</th>
                      <th>Total</th>
                      <th>Estado Pedido</th>
                      <th>Estado Entrega</th>
                      <th>Estado Cobro</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${pedidos.map(p => `
                      <tr>
                        <td><strong>${escapeHtml(p.id)}</strong></td>
                        <td>${escapeHtml(p.cliente)}</td>
                        <td>${p.unidades} × ${escapeHtml(p.presentacion)} (${p.kgTotales.toFixed(2)} kg)</td>
                        <td><strong>$${p.totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong></td>
                        <td><span class="badge badge-success">${escapeHtml(p.estadoPedido)}</span></td>
                        <td><span class="badge ${p.estadoEntrega.startsWith('Entregado') ? 'badge-success' : 'badge-warning'}">${escapeHtml(p.estadoEntrega)}</span></td>
                        <td><span class="badge ${p.estadoCobro.startsWith('Liquidado') ? 'badge-success' : 'badge-warning'}">${escapeHtml(p.estadoCobro)}</span></td>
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

CooperaLote.SCREEN_RENDERERS['V02'] = function () {
      const store = getStore();
      const clientes = store.organizacion.clientesList || [];

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Cartera de Clientes Comerciales</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Directorio de compradores, tiendas gourmet y contratos vigentes.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.openNewClienteModal();">+ Registrar Cliente</button>
          </div>

          <div class="card">
            ${clientes.length === 0 ? `
              <div style="text-align: center; padding: 36px 16px;">
                <div style="margin-bottom: 12px; color: var(--muted);">${ICONS.handshake}</div>
                <h3 style="font-size: 16px; font-weight: 750; color: var(--ink); margin-bottom: 6px;">No hay clientes en el catálogo</h3>
                <p style="font-size: 13px; color: var(--muted); max-width: 420px; margin: 0 auto 16px;">
                  Registra envasadores, mayoristas o tiendas gourmet para vincular contratos y generar pedidos.
                </p>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.openNewClienteModal();">+ Registrar primer cliente</button>
              </div>
            ` : `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Cliente / Razón Social</th>
                      <th>Tipo</th>
                      <th>Contacto Principal</th>
                      <th>Ciudad</th>
                      <th>Pedidos Activos</th>
                      <th>Saldo por Cobrar</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${clientes.map(cli => `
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
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['V03'] = function () {
      const store = getStore();
      const pedidos = store.organizacion.pedidosList || [];

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Control de Pedidos Comerciales</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Tres estados independientes: Pedido, Entrega de inventario y Cobro.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">+ Nuevo Pedido</button>
          </div>

          ${pedidos.length === 0 ? `
            <div class="card" style="text-align: center; padding: 40px 20px;">
              <h3 style="font-size: 17px; font-weight: 800; color: var(--ink); margin-bottom: 8px;">No hay pedidos comerciales activos</h3>
              <p style="font-size: 13.5px; color: var(--muted); margin: 0 auto 18px; max-width: 440px;">Crea un pedido seleccionando un cliente de la cartera y reservando kilogramos disponibles en bodega.</p>
              <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">+ Crear primer pedido</button>
            </div>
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
                    <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('V05');">${ICONS.package} Despacho</button>
                    <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('V06');">${ICONS.dollar} Registrar Cobro</button>
                  </div>
                </div>

                <div style="margin: 14px 0;">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Concepto</th>
                        <th>Presentación</th>
                        <th>Equivalencia en kg</th>
                        <th>Precio Unitario</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>${escapeHtml(ped.concepto)}</strong></td>
                        <td>${ped.unidades} × ${escapeHtml(ped.presentacion)}</td>
                        <td><strong>${ped.kgTotales.toFixed(2)} kg</strong> netos</td>
                        <td>$${ped.precioUnitario.toFixed(2)} MXN</td>
                        <td><strong>$${ped.totalMxn.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong></td>
                      </tr>
                    </tbody>
                  </table>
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

CooperaLote.SCREEN_RENDERERS['V04'] = function (variant) {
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
                  <input type="number" id="v04Unidades" class="form-control" value="20" min="1" oninput="window.CooperaLote.recalcPedidoPreview();">
                </div>
                <div>
                  <label class="form-label">Presentación</label>
                  <select id="v04Presentacion" class="form-control" onchange="window.CooperaLote.recalcPedidoPreview();">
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
                  <input type="number" id="v04PrecioUnit" class="form-control" value="95.00" step="0.50" oninput="window.CooperaLote.recalcPedidoPreview();">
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
                <button class="btn-secondary" type="button" onclick="window.CooperaLote.navigateTo('V01');">Cancelar</button>
                <button class="btn-primary" type="button" onclick="window.CooperaLote.submitNuevoPedidoComercial();">
                  Confirmar y Reservar Pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['V05'] = function () {
      const store = getStore();
      const org = store.organizacion || {};
      const ped = (org.pedidosList || []).find(p => !p.estadoEntrega.startsWith('Entregado')) || (org.pedidosList || [])[0];
      const bodegaActual = org.bodegaKg || 0;

      if (!ped) {
        return `
          <div class="card" style="text-align: center; padding: 40px 20px;">
            <h3 style="font-size: 18px; font-weight: 800; color: var(--ink);">No hay pedidos pendientes de despacho</h3>
            <p style="font-size: 13.5px; color: var(--muted); margin: 8px auto 18px;">Levanta primero un pedido comercial en V04 para generar su orden de salida de almacén.</p>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">+ Crear pedido comercial</button>
          </div>
        `;
      }

      const saldoResultante = Math.max(0, bodegaActual - ped.kgTotales);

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
                <input type="text" class="form-control" value="LOT-2026-MAYA-001 (${escapeHtml(org.nombre)})" readonly style="background: var(--surface-alt); font-weight: 700;">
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

            <div style="display: flex; justify-content: flex-end; gap: 10px;">
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('V03');">Volver a pedidos</button>
              <button class="btn-primary" onclick="window.CooperaLote.confirmarDespachoComercial('${escapeHtml(ped.id)}');">
                Confirmar Salida y Generar Remisión
              </button>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['V06'] = function () {
      const store = getStore();
      const org = store.organizacion || {};
      const ped = (org.pedidosList || []).find(p => (p.totalMxn - p.cobradoMxn) > 0.01) || (org.pedidosList || [])[0];

      if (!ped) {
        return `
          <div class="card" style="text-align: center; padding: 40px 20px;">
            <h3 style="font-size: 18px; font-weight: 800; color: var(--ink);">No hay cobros pendientes</h3>
            <p style="font-size: 13.5px; color: var(--muted); margin: 8px auto 18px;">Todos los pedidos actuales se encuentran liquidados o no hay pedidos registrados.</p>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V03');">Ver pedidos</button>
          </div>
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
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('V03');">Cancelar</button>
              <button class="btn-primary" ${saldoPendiente <= 0 ? 'disabled' : ''} onclick="window.CooperaLote.registrarCobroComercial('${escapeHtml(ped.id)}');">
                Confirmar y Acreditar Cobro
              </button>
            </div>
          </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
