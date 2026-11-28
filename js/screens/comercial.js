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
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const ICONS = CooperaLote.ICONS;

CooperaLote.SCREEN_RENDERERS['V01'] = function () {
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 22px; font-weight: 800; color: var(--ink);">Resumen Comercial · Ventas</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Seguimiento independiente de pedidos, despachos y cobros registrados.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">
              + Nuevo Pedido Comercial
            </button>
          </div>

          <!-- Métricas Comerciales -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Pedidos por preparar</div>
              <div class="stat-value">0 <span class="unit">activos</span></div>
              <div class="stat-sub">Al día</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Entregas pendientes</div>
              <div class="stat-value">0.00 <span class="unit">kg</span></div>
              <div class="stat-sub">Despachado al 100%</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Cobros por registrar</div>
              <div class="stat-value" style="color: var(--accent);">$1,800.00 <span class="unit">MXN</span></div>
              <div class="stat-sub">Saldo pendiente PED-2026-0042</div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Ventas confirmadas mes</div>
              <div class="stat-value">$3,600.00 <span class="unit">MXN</span></div>
              <div class="stat-sub">Total facturado/acordado</div>
            </div>
          </div>

          <!-- Pedidos Recientes -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Pedidos recientes en curso</h3>
              <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('V03');">Ver todos los pedidos →</button>
            </div>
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
                  <tr>
                    <td><strong>PED-2026-0042</strong></td>
                    <td>Boutique Orgánica Peninsular</td>
                    <td>40 frascos 500g (20.00 kg)</td>
                    <td><strong>$3,600.00 MXN</strong></td>
                    <td><span class="badge badge-success">Confirmado</span></td>
                    <td><span class="badge badge-success">Entregado (20kg)</span></td>
                    <td><span class="badge badge-warning">Parcial ($1,800)</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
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
      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Control de Pedidos Comerciales</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Tres estados independientes: Pedido, Entrega de inventario y Cobro.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.navigateTo('V04');">+ Nuevo Pedido</button>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <span class="view-code-tag">PED-2026-0042</span>
                <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">Boutique Orgánica Peninsular</span>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn-secondary btn-sm" onclick="window.CooperaLote.navigateTo('V05');">${ICONS.package} Ver Entrega</button>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.navigateTo('V06');">${ICONS.dollar} Registrar Cobro</button>
              </div>
            </div>

            <!-- Desglose de Líneas de Pedido -->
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
                    <td><strong>Miel Multiflora Chenes Extra</strong></td>
                    <td>40 frascos de 500 g</td>
                    <td><strong>20.00 kg</strong> netos</td>
                    <td>$90.00 MXN</td>
                    <td><strong>$3,600.00 MXN</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Triple Estado del Pedido -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-top: 14px;">
              <div>
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">1. Estado de Pedido</div>
                <div style="margin-top: 4px;"><span class="badge badge-success">Confirmado</span></div>
                <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Compromiso pactado</div>
              </div>

              <div>
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">2. Estado de Entrega Física</div>
                <div style="margin-top: 4px;"><span class="badge badge-success">Entregado completo</span></div>
                <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">20.00 kg salieron de bodega</div>
              </div>

              <div>
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--muted);">3. Estado de Cobro</div>
                <div style="margin-top: 4px;"><span class="badge badge-warning">Parcial ($1,800.00)</span></div>
                <div style="font-size: 11.5px; color: var(--muted); margin-top: 2px;">Resta cobrar: $1,800.00 MXN</div>
              </div>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['V04'] = function (variant) {
      const isConflict = variant === 'conflicto';

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Crear Pedido Comercial</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Captura líneas, comprueba disponibilidad y reserva existencias.</p>
          </div>

          ${isConflict ? `
            <div class="notice-box notice-warning">
              <span class="icon-inline">${ICONS.alert}</span>
              <div>
                <strong>Disponibilidad cambiante durante la captura</strong>
                <p>El pedido requiere 20.00 kg y la disponibilidad bajó a 15.00 kg. Tu borrador se conserva para que ajustes las unidades.</p>
              </div>
            </div>
          ` : ''}

          <div class="card">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
              <div class="form-group">
                <label class="form-label">Cliente <span class="req">*</span></label>
                <select class="form-control">
                  <option selected>Boutique Orgánica Peninsular (Mérida)</option>
                  <option>Distribuidora Miel del Sureste (Cancún)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Fecha comprometida de entrega <span class="req">*</span></label>
                <input type="date" class="form-control" value="2026-11-10">
              </div>

              <div class="form-group">
                <label class="form-label">Disponibilidad en bodega</label>
                <input type="text" class="form-control" value="80.00 kg de Miel Multiflora" readonly style="background: var(--surface-alt); font-weight: 700;">
              </div>
            </div>

            <!-- Líneas del Pedido -->
            <div style="background: var(--surface-alt); padding: 16px; border-radius: var(--radius); margin-bottom: 20px;">
              <h4 style="font-size: 14px; font-weight: 750; color: var(--ink); margin-bottom: 12px;">Línea 1 · Presentación envasada</h4>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
                <div>
                  <label class="form-label">Cantidad (unidades)</label>
                  <input type="number" class="form-control" value="40">
                </div>
                <div>
                  <label class="form-label">Presentación</label>
                  <select class="form-control">
                    <option selected>Frasco de vidrio 500 g</option>
                    <option>Frasco de vidrio 1 kg</option>
                  </select>
                </div>
                <div>
                  <label class="form-label">Equivalencia automática</label>
                  <input type="text" class="form-control" value="20.00 kg" readonly style="background: var(--surface); font-weight: 700;">
                </div>
                <div>
                  <label class="form-label">Precio unitario (MXN)</label>
                  <input type="number" class="form-control" value="90.00" step="0.50">
                </div>
                <div>
                  <label class="form-label">Subtotal</label>
                  <input type="text" class="form-control" value="$3,600.00 MXN" readonly style="background: var(--surface); font-weight: 800; color: var(--primary);">
                </div>
              </div>
            </div>

            <!-- Resumen Final -->
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 16px; border-top: 1px solid var(--line); flex-wrap: wrap; gap: 12px;">
              <div>
                <span style="font-size: 14px; color: var(--muted);">Total comprometido: <strong>20.00 kg</strong> | Total a cobrar:</span>
                <span style="font-size: 22px; font-weight: 850; color: var(--ink); margin-left: 8px;">$3,600.00 MXN</span>
              </div>
              <div style="display: flex; gap: 10px;">
                <button class="btn-secondary" type="button" onclick="window.CooperaLote.navigateTo('V01');">Guardar borrador</button>
                <button class="btn-primary" type="button" onclick="window.CooperaLote.showToast('Pedido PED-2026-0042 confirmado. 20.00 kg comprometidos.'); window.CooperaLote.navigateTo('V03');">
                  Confirmar Pedido ($3,600.00)
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['V05'] = function (variant) {
      const isPartial = variant === 'parcial';

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Preparar Entrega y Despacho de Pedido</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Genera una única salida vinculada en Kardex y libera compromisos de existencias.</p>
          </div>

          ${isPartial ? `
            <div class="notice-box notice-warning">
              <span class="icon-inline">${ICONS.package}</span>
              <div>
                <strong>Despacho Parcial Seleccionado</strong>
                <p>Se despacharán 20 unidades de 40 (10.00 kg). Las 20 restantes quedarán pendientes por entregar.</p>
              </div>
            </div>
          ` : ''}

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Salida de almacén para PED-2026-0042</h3>
              <span class="badge badge-primary">Boutique Orgánica Peninsular</span>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
              <div class="form-group">
                <label class="form-label">Lote asignado</label>
                <input type="text" class="form-control" value="LOT-2026-MAYA-001 (Chenes)" readonly style="background: var(--surface-alt); font-weight: 700;">
              </div>

              <div class="form-group">
                <label class="form-label">Cantidad a despachar</label>
                <input type="text" class="form-control" value="${isPartial ? '20 frascos (10.00 kg)' : '40 frascos de 500 g (20.00 kg)'}" readonly style="background: var(--surface-alt); font-weight: 700;">
              </div>

              <div class="form-group">
                <label class="form-label">Impacto en existencia física</label>
                <input type="text" class="form-control" value="100.00 kg → ${isPartial ? '90.00 kg' : '80.00 kg'}" readonly style="background: var(--surface-alt); font-weight: 800; color: var(--error-ink);">
              </div>
            </div>

            <div style="background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-bottom: 20px; font-size: 13px; color: var(--muted);">
              ℹ️ Al confirmar, el inventario se actualizará en O05 con una sola salida vinculada (MOV-002). No registra cobro automático de dinero.
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px;">
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('V03');">Cancelar</button>
              <button class="btn-primary" onclick="window.CooperaLote.showToast('Salida confirmada. 20.00 kg despachados.'); window.CooperaLote.navigateTo('V03');">
                Confirmar Salida y Generar Remisión
              </button>
            </div>
          </div>
        </div>
      `;
    };

CooperaLote.SCREEN_RENDERERS['V06'] = function (variant) {
      const isError = variant === 'conflicto' || variant === 'error';

      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Registrar Cobro Recibido</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Registra pagos declarados de clientes. No altera existencias físicas de inventario.</p>
          </div>

          ${isError ? `
            <div class="notice-box notice-error">
              <span class="icon-inline">${ICONS.alert}</span>
              <div>
                <strong>Error en el importe capturado</strong>
                <p>El importe capturado ($2,000.00 MXN) supera el saldo pendiente del pedido ($1,800.00 MXN). Los datos se conservan.</p>
              </div>
            </div>
          ` : ''}

          <div class="card" style="max-width: 700px;">
            <div class="card-header">
              <div>
                <span class="view-code-tag">PED-2026-0042</span>
                <span style="font-weight: 750; font-size: 16px; margin-left: 8px;">Boutique Orgánica Peninsular</span>
              </div>
              <span class="badge badge-warning">Saldo pendiente</span>
            </div>

            <!-- Resumen de Cuentas del Pedido -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: var(--surface-alt); padding: 14px; border-radius: var(--radius); margin-bottom: 20px; text-align: center;">
              <div>
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Total Pedido</div>
                <div style="font-size: 18px; font-weight: 850; color: var(--ink);">$3,600.00</div>
              </div>
              <div>
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Cobrado Antes</div>
                <div style="font-size: 18px; font-weight: 850; color: var(--primary);">$1,800.00</div>
              </div>
              <div>
                <div style="font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase;">Saldo por Registrar</div>
                <div style="font-size: 18px; font-weight: 850; color: var(--accent);">$1,800.00</div>
              </div>
            </div>

            <!-- Formulario de Cobro -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label">Importe a registrar (MXN) <span class="req">*</span></label>
                <input type="number" class="form-control" value="${isError ? '2000.00' : '1800.00'}" step="0.50" style="font-size: 16px; font-weight: 700;">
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
                <input type="date" class="form-control" value="2026-11-06">
              </div>

              <div class="form-group">
                <label class="form-label">Referencia / Folio bancario</label>
                <input type="text" class="form-control" value="SPEI-77491209">
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line);">
              <button class="btn-secondary" onclick="window.CooperaLote.navigateTo('V03');">Cancelar</button>
              <button class="btn-primary" onclick="window.CooperaLote.showToast('Cobro de $1,800.00 MXN registrado. Saldo liquidado al 100%.'); window.CooperaLote.navigateTo('V03');">
                Registrar Cobro ($1,800.00 MXN)
              </button>
            </div>
          </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
