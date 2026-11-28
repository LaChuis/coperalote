/**
 * CooperaLote - Pantallas de Gestión y Configuración
 * G01: Equipo y Permisos del Espacio
 * G02: Preferencias del Espacio y Ayuda
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};
  CooperaLote.SCREEN_RENDERERS = CooperaLote.SCREEN_RENDERERS || {};

  const getStore = () => CooperaLote.getStore();
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);

CooperaLote.SCREEN_RENDERERS['G01'] = function () {
      const store = getStore();
      const equipo = store.organizacion.equipoList || [];

      return `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Equipo y Permisos del Espacio</h2>
              <p style="font-size: 13.5px; color: var(--muted);">Administrar accesos y responsabilidades operativas en la cooperativa.</p>
            </div>
            <button class="btn-primary" onclick="window.CooperaLote.openInviteMemberModal();">+ Invitar Integrante</button>
          </div>

          <div class="card">
            ${equipo.length === 0 ? `
              <div style="text-align: center; padding: 36px 16px;">
                <h3 style="font-size: 16px; font-weight: 750; color: var(--ink); margin-bottom: 6px;">No hay integrantes adicionales</h3>
                <p style="font-size: 13px; color: var(--muted); margin-bottom: 16px;">Invita a encargados de báscula, almacén o comercialización.</p>
                <button class="btn-primary btn-sm" onclick="window.CooperaLote.openInviteMemberModal();">+ Invitar primer integrante</button>
              </div>
            ` : `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo Electrónico</th>
                      <th>Responsabilidad</th>
                      <th>Alcance de Tareas</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${equipo.map(m => `
                      <tr>
                        <td><strong>${escapeHtml(m.nombre)}</strong></td>
                        <td><span style="font-family: var(--font-mono); font-size: 12px; color: var(--muted);">${escapeHtml(m.correo)}</span></td>
                        <td><span class="badge badge-info">${escapeHtml(m.rol)}</span></td>
                        <td style="font-size: 12.5px; color: var(--muted);">${escapeHtml(m.alcance || 'Operaciones autorizadas')}</td>
                        <td><span class="badge badge-success">Activo</span></td>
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

CooperaLote.SCREEN_RENDERERS['G02'] = function () {
      return `
        <div>
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; color: var(--ink);">Preferencias del Espacio y Ayuda</h2>
            <p style="font-size: 13.5px; color: var(--muted);">Unidades de medida, moneda, zona horaria y guías de uso.</p>
          </div>

          <div class="card" style="max-width: 700px;">
            <div class="card-header">
              <h3 class="card-title">Configuración Regional</h3>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div class="form-group">
                <label class="form-label">Unidad de masa predeterminada</label>
                <select class="form-control">
                  <option selected>Kilogramos (kg)</option>
                  <option>Libras (lb)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Moneda</label>
                <select class="form-control">
                  <option selected>Peso Mexicano (MXN $)</option>
                  <option>Dólar Estadounidense (USD $)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Zona horaria</label>
                <select class="form-control">
                  <option selected>Zona Sureste (Cancún / Chetumal, GMT-5)</option>
                  <option>Centro de México (GMT-6)</option>
                </select>
              </div>
            </div>

            <div style="margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); display: flex; justify-content: flex-end;">
              <button class="btn-primary" onclick="window.CooperaLote.showToast('Preferencias guardadas');">Guardar preferencias</button>
            </div>
          </div>
        </div>
      `;
    };
})(typeof window !== 'undefined' ? window : globalThis);
