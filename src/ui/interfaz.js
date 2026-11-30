import { CooperaLote } from '../core/global.js';
import { getStore } from '../data/estado.js';
import { saveStore } from '../data/estado.js';
import { escapeHtml } from '../core/html.js';
import { navigateTo } from '../app/app.js';
import { setRole } from '../app/app.js';
import { renderCurrentScreen } from '../app/app.js';
import { validarInvitacion, generarInvitacion, listarInvitaciones, eliminarInvitacion } from '../data/firebaseAuth.js';
import { tabla } from './componentes.js';
import { registrarProductor } from '../domain/operations/padron.js';

/**
 * CooperaLote - Sistema de Interfaz de Usuario (UI)
 * Modales in-app, notificaciones toast, controles táctiles y cajones interactivos.
 */

const getRoleNav = () => CooperaLote.ROLE_NAV || {};
const getAppState = () => CooperaLote.appState || { currentScreen: 'A01', currentVariant: 'principal' };

export function showToast(message) {
  const toast = document.getElementById('appToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3800);
}


let ultimoFocoModal = null;

function atraparFocoModal(evento) {
  if (evento.key !== 'Tab') return;
  const dialog = document.getElementById('appModalDialog');
  if (!dialog || !dialog.classList.contains('is-open')) return;
  const focusables = [
    ...dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
  ];
  if (focusables.length === 0) return;
  const primero = focusables[0];
  const ultimo = focusables[focusables.length - 1];
  if (evento.shiftKey && document.activeElement === primero) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    primero.focus();
  }
}

export function openModal({ title, subtitle, contentHtml, primaryBtnText, onPrimary, secondaryBtnText = 'Cancelar' }) {
  const backdrop = document.getElementById('appModalBackdrop');
  const dialog = document.getElementById('appModalDialog');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalBody = document.getElementById('modalBody');
  const modalFooter = document.getElementById('modalFooter');

  if (typeof document !== 'undefined' && document.activeElement && document.activeElement !== document.body) {
    ultimoFocoModal = document.activeElement;
  }

  if (modalTitle) modalTitle.textContent = title;
  if (modalSubtitle) modalSubtitle.textContent = subtitle || '';
  if (modalBody) modalBody.innerHTML = contentHtml;
  if (modalFooter) {
    modalFooter.innerHTML = `
      <button type="button" class="btn-secondary" data-action="close-modal">${escapeHtml(secondaryBtnText)}</button>
      ${primaryBtnText ? `<button type="button" class="btn-primary" id="modalPrimaryBtn">${escapeHtml(primaryBtnText)}</button>` : ''}
    `;
    if (primaryBtnText && onPrimary) {
      document.getElementById('modalPrimaryBtn')?.addEventListener('click', () => {
        onPrimary();
      });
    }
  }
  backdrop?.classList.add('is-open');
  if (dialog) {
    dialog.classList.add('is-open');
    if (!dialog.__focusTrapBound) {
      dialog.__focusTrapBound = true;
      dialog.addEventListener('keydown', atraparFocoModal);
    }
    const primero = dialog.querySelector('input, select, textarea, #modalPrimaryBtn, button');
    if (primero && typeof primero.focus === 'function') {
      setTimeout(() => primero.focus(), 30);
    }
  }
}

export function closeModal() {
  document.getElementById('appModalBackdrop')?.classList.remove('is-open');
  document.getElementById('appModalDialog')?.classList.remove('is-open');
  if (ultimoFocoModal && typeof ultimoFocoModal.focus === 'function') {
    ultimoFocoModal.focus();
    ultimoFocoModal = null;
  }
}

export function openCreateSpaceModal(initialTab = 'productor') {
  const store = getStore();
  const defaultProdName = store.productor?.nombre || 'Productor 01';
  const defaultOrgName = store.organizacion?.nombre || 'Cooperativa Apícola del Mayab';
  const defaultLocation = store.productor?.procedencia || 'Othón P. Blanco';

  openModal({
    title: 'Crear o vincular espacio de trabajo',
    subtitle: 'Elige qué tipo de espacio deseas configurar. En CooperaLote puedes operar como productor independiente, como centro de acopio de cooperativa o gestionar el área comercial.',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 18px;">
        <!-- Selector de pestañas segmentadas estilo Apple -->
        <div style="display: flex; background: rgba(0,0,0,0.05); padding: 3px; border-radius: 980px; gap: 4px;">
          <button type="button" id="tabCreateProd" class="apple-segment-tab ${initialTab === 'productor' ? 'active' : ''}" style="flex: 1; padding: 7px 10px; font-size: 12.5px; font-weight: 700; border-radius: 980px; border: none; cursor: pointer; transition: all 0.16s ease; background: ${initialTab === 'productor' ? '#FFFFFF' : 'transparent'}; color: #163C35; box-shadow: ${initialTab === 'productor' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'};">
            1. Apiario Propio (P01)
          </button>
          <button type="button" id="tabCreateOrg" class="apple-segment-tab ${initialTab === 'organizacion' ? 'active' : ''}" style="flex: 1; padding: 7px 10px; font-size: 12.5px; font-weight: 700; border-radius: 980px; border: none; cursor: pointer; transition: all 0.16s ease; background: ${initialTab === 'organizacion' ? '#FFFFFF' : 'transparent'}; color: #163C35; box-shadow: ${initialTab === 'organizacion' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'};">
            2. Centro de Acopio (O01)
          </button>
          <button type="button" id="tabCreateCom" class="apple-segment-tab ${initialTab === 'comercial' ? 'active' : ''}" style="flex: 1; padding: 7px 10px; font-size: 12.5px; font-weight: 700; border-radius: 980px; border: none; cursor: pointer; transition: all 0.16s ease; background: ${initialTab === 'comercial' ? '#FFFFFF' : 'transparent'}; color: #163C35; box-shadow: ${initialTab === 'comercial' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'};">
            3. Área Comercial (V01)
          </button>
        </div>

        <!-- Panel 1: Productor -->
        <div id="panelCreateProd" style="display: ${initialTab === 'productor' ? 'flex' : 'none'}; flex-direction: column; gap: 12px;">
          <div class="form-group">
            <label class="form-label" for="newSpaceTitular">Nombre del productor o titular <span class="req">*</span></label>
            <input type="text" id="newSpaceTitular" class="form-control" placeholder="Ej. Mateo Pech Chan" value="${escapeHtml(defaultProdName)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="newSpaceLocation">Procedencia general (Municipio) <span class="req">*</span></label>
            <select id="newSpaceLocation" class="form-control">
              <option value="Othón P. Blanco" ${defaultLocation.includes('Othón') ? 'selected' : ''}>Othón P. Blanco</option>
              <option value="Bacalar" ${defaultLocation.includes('Bacalar') ? 'selected' : ''}>Bacalar</option>
              <option value="Felipe Carrillo Puerto" ${defaultLocation.includes('Felipe') ? 'selected' : ''}>Felipe Carrillo Puerto</option>
              <option value="José María Morelos" ${defaultLocation.includes('José') ? 'selected' : ''}>José María Morelos</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="newSpaceModalidad">¿Modalidad de trabajo?</label>
            <select id="newSpaceModalidad" class="form-control">
              <option value="independiente">Producción propia, inventario y ventas directas</option>
              <option value="integrante">Producción propia y entregas a organizaciones</option>
            </select>
          </div>
        </div>

        <!-- Panel 2: Organización / Acopio -->
        <div id="panelCreateOrg" style="display: ${initialTab === 'organizacion' ? 'flex' : 'none'}; flex-direction: column; gap: 12px;">
          <div class="notice-box notice-info" style="margin: 0; padding: 10px 14px; font-size: 12.5px;">
            El centro de acopio permite recibir entregas en rampa, verificar báscula con doble pesada y consolidar lotes trazables.
          </div>
          <div class="form-group">
            <label class="form-label" for="newOrgName">Nombre de la Organización o Cooperativa <span class="req">*</span></label>
            <input type="text" id="newOrgName" class="form-control" placeholder="Ej. Cooperativa Apícola del Mayab" value="${escapeHtml(defaultOrgName)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="newOrgAcopio">Ubicación de la nave de acopio / báscula</label>
            <input type="text" id="newOrgAcopio" class="form-control" placeholder="Ej. Othón P. Blanco, Quintana Roo" value="${escapeHtml(store.organizacion?.acopioUbicacion || 'Othón P. Blanco, Quintana Roo')}">
          </div>
        </div>

        <!-- Panel 3: Comercial -->
        <div id="panelCreateCom" style="display: ${initialTab === 'comercial' ? 'flex' : 'none'}; flex-direction: column; gap: 12px;">
          <div class="notice-box notice-info" style="margin: 0; padding: 10px 14px; font-size: 12.5px;">
            El área comercial coordina la cartera de clientes, contratos, pedidos mayoristas, entregas a compradores y registro de cobros.
          </div>
          <div class="form-group">
            <label class="form-label" for="newComOrgName">Organización o razón comercial de ventas</label>
            <input type="text" id="newComOrgName" class="form-control" placeholder="Ej. Cooperativa Apícola del Mayab" value="${escapeHtml(defaultOrgName)}">
          </div>
        </div>
      </div>
    `,
    primaryBtnText: 'Crear y entrar al espacio',
    onPrimary: () => {
      let activeTab = 'productor';
      const btnProd = document.getElementById('tabCreateProd');
      const btnOrg = document.getElementById('tabCreateOrg');
      const btnCom = document.getElementById('tabCreateCom');
      if (btnOrg?.classList.contains('active')) activeTab = 'organizacion';
      else if (btnCom?.classList.contains('active')) activeTab = 'comercial';

      const st = getStore();
      if (!st.sesion) st.sesion = {};

      if (activeTab === 'productor') {
        const titular = document.getElementById('newSpaceTitular')?.value.trim() || 'Productor 01';
        const procedencia = document.getElementById('newSpaceLocation')?.value || 'Othón P. Blanco';
        const modalidad = document.getElementById('newSpaceModalidad')?.value || 'independiente';
        st.sesion.tieneEspacioPropio = true;
        st.sesion.nombre = titular;
        st.productor.nombre = titular;
        st.productor.procedencia = procedencia;
        st.productor.espacioNombre = `Mi producción · ${titular}`;
        st.productor.modalidad = modalidad;
        saveStore(st);
        closeModal();
        showToast(`Espacio "Mi producción · ${titular}" creado con éxito`);
        setRole('productor');
        navigateTo('P01');
      } else if (activeTab === 'organizacion') {
        const orgName = document.getElementById('newOrgName')?.value.trim() || 'Cooperativa Apícola';
        const orgUbic = document.getElementById('newOrgAcopio')?.value.trim() || 'Othón P. Blanco, Quintana Roo';
        st.sesion.tieneOrganizacionVinculada = true;
        st.organizacion.nombre = orgName;
        st.organizacion.acopioUbicacion = orgUbic;
        saveStore(st);
        closeModal();
        showToast(`Centro de Acopio "${orgName}" configurado`);
        setRole('organizacion');
        navigateTo('O01');
      } else {
        const comOrg = document.getElementById('newComOrgName')?.value.trim() || defaultOrgName;
        st.sesion.tieneOrganizacionVinculada = true;
        st.sesion.tieneEspacioComercial = true;
        st.organizacion.nombre = comOrg;
        saveStore(st);
        closeModal();
        showToast(`Espacio Comercial de "${comOrg}" activado`);
        setRole('comercial');
        navigateTo('V01');
      }
    }
  });

  // Conectar interactividad de los tabs
  setTimeout(() => {
    const tabs = [
      { tab: document.getElementById('tabCreateProd'), panel: document.getElementById('panelCreateProd') },
      { tab: document.getElementById('tabCreateOrg'), panel: document.getElementById('panelCreateOrg') },
      { tab: document.getElementById('tabCreateCom'), panel: document.getElementById('panelCreateCom') }
    ];

    tabs.forEach(({ tab, panel }) => {
      if (!tab) return;
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          if (!t.tab) return;
          t.tab.classList.remove('active');
          t.tab.style.background = 'transparent';
          t.tab.style.boxShadow = 'none';
          if (t.panel) t.panel.style.display = 'none';
        });
        tab.classList.add('active');
        tab.style.background = '#FFFFFF';
        tab.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
        if (panel) panel.style.display = 'flex';
      });
    });
  }, 20);
}

export function activateAdditionalSpace(spaceId) {
  const store = getStore();
  const found = (store.espaciosAdicionales || []).find(s => s.id === spaceId);
  if (found) {
    store.productor.espacioNombre = found.nombre;
    store.productor.procedencia = found.ubicacion;
    saveStore(store);
    showToast(`Espacio activo: ${found.nombre}`);
  }
  setRole('productor');
  navigateTo('P01');
}

export function openCheckInviteModal() {
  const store = getStore();
  const currentCoop = store.organizacion?.nombre || 'Cooperativa Apícola del Mayab';
  const currentCode = store.organizacion?.codigoInvitacion || 'INV-MAYAB-2026';
  openModal({
    title: 'Revisar invitación',
    subtitle: 'Participar en una organización requiere una vinculación o invitación explícita (sistema.md §2 y §6).',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label" for="inviteCode">Código o referencia de invitación <span class="req">*</span></label>
          <input type="text" id="inviteCode" class="form-control" value="${escapeHtml(currentCode)}" placeholder="Ej. INV-MAYAB-2026">
          <div class="form-hint">Si ingresas un código inválido, el sistema mostrará ayuda sin exponer registros ajenos.</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="inviteOrgName">Organización que emite la invitación</label>
          <input type="text" id="inviteOrgName" class="form-control" value="${escapeHtml(currentCoop)}">
        </div>
        <div class="notice-box notice-info" style="margin: 0; padding: 12px;">
          <p style="font-size: 13px; margin: 0; color: #163C35;">
            <strong>Alcance de la invitación:</strong> Permite remitir entregas a <strong>${escapeHtml(currentCoop)}</strong> y consultar los registros autorizados según tu rol, manteniendo separados tus registros propios.
          </p>
        </div>
      </div>
    `,
    primaryBtnText: 'Aceptar invitación y vincular espacio',
    onPrimary: async () => {
      const codeVal = (document.getElementById('inviteCode')?.value || '').trim();
      const resultado = await validarInvitacion(codeVal);

      if (!resultado.ok) {
        showToast(resultado.mensaje);
        return;
      }

      // Una invitacion valida solo vincula a donde el productor entrega -nunca
      // concede las pantallas de organizacion ni comercial. Esas pertenecen a
      // cuentas de personal de la cooperativa, con su propio rol en Firebase.
      const st = getStore();
      if (!st.productor) st.productor = {};
      st.productor.organizacionVinculada = resultado.organizacion;
      saveStore(st);
      closeModal();
      showToast(`Invitación aceptada: tus entregas quedan vinculadas a "${resultado.organizacion}"`);
      renderCurrentScreen();
    }
  });
}

/**
 * Panel de control de invitaciones de la organizacion: genera codigos nuevos
 * (con vigencia de una semana, un mes o sin vencimiento), y lista los que ya
 * existen para poder ver cuantos hay y eliminarlos.
 */
export function openGenerateInviteModal() {
  openModal({
    title: 'Invitaciones de la organización',
    subtitle: 'Genera códigos para que un productor vincule sus entregas, y administra los que ya existen.',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap;">
          <div class="form-group" style="margin: 0;">
            <label class="form-label" for="inviteVigencia">Vigencia del nuevo código</label>
            <select id="inviteVigencia" class="form-control">
              <option value="semana">1 semana</option>
              <option value="mes" selected>1 mes</option>
              <option value="nunca">Nunca expira</option>
            </select>
          </div>
          <button type="button" class="btn-primary" id="btnGenerarNuevaInvitacion">+ Generar código</button>
        </div>
        <div id="listaInvitacionesBody">
          <p style="font-size: 13px; color: #52635D;">Cargando invitaciones…</p>
        </div>
      </div>
    `,
    secondaryBtnText: 'Cerrar'
  });

  document.getElementById('btnGenerarNuevaInvitacion')?.addEventListener('click', async (evento) => {
    const boton = evento.currentTarget;
    boton.disabled = true;
    const vigencia = document.getElementById('inviteVigencia')?.value || 'mes';
    const orgNombre = getStore().organizacion?.nombre || 'Cooperativa Apícola del Mayab';
    const resultado = await generarInvitacion(orgNombre, vigencia);
    boton.disabled = false;

    if (!resultado.ok) {
      showToast(resultado.mensaje);
      return;
    }
    showToast(`Código generado: ${resultado.codigo}`);
    refrescarListaInvitaciones();
  });

  refrescarListaInvitaciones();
}

async function refrescarListaInvitaciones() {
  const contenedor = document.getElementById('listaInvitacionesBody');
  if (!contenedor) return;
  contenedor.innerHTML = '<p style="font-size: 13px; color: #52635D;">Cargando invitaciones…</p>';

  const orgNombre = getStore().organizacion?.nombre || 'Cooperativa Apícola del Mayab';
  const resultado = await listarInvitaciones(orgNombre);

  // El modal pudo haberse cerrado mientras esperabamos la respuesta.
  if (!document.getElementById('listaInvitacionesBody')) return;

  if (!resultado.ok) {
    contenedor.innerHTML = `<p style="font-size: 13px; color: #B91C1C;">${escapeHtml(resultado.mensaje)}</p>`;
    return;
  }

  if (resultado.invitaciones.length === 0) {
    contenedor.innerHTML = '<p style="font-size: 13px; color: #52635D;">Todavía no has generado ningún código.</p>';
    return;
  }

  const estadoBadge = (inv) => {
    if (inv.usada) return '<span class="badge badge-neutral">Usada</span>';
    if (inv.vencida) return '<span class="badge badge-warning">Vencida</span>';
    return '<span class="badge badge-success">Disponible</span>';
  };

  contenedor.innerHTML = `
    <p style="font-size: 12.5px; color: #52635D; margin: 0 0 8px;">${resultado.invitaciones.length} código(s) generado(s) para esta organización.</p>
    <div style="max-height: 280px; overflow-y: auto; border: 1px solid #E2E8F0; border-radius: 10px;">
      ${tabla({
        columnas: ['Código', 'Estado', 'Vence', 'Acciones'],
        filas: resultado.invitaciones.map((inv) => `
          <tr>
            <td style="font-family: var(--font-mono);">${escapeHtml(inv.codigo)}</td>
            <td>${estadoBadge(inv)}</td>
            <td>${escapeHtml(inv.expiraTexto)}</td>
            <td>
              <button type="button" class="btn-secondary btn-sm" data-action="eliminar-invitacion" data-codigo="${escapeHtml(inv.codigo)}">Eliminar</button>
            </td>
          </tr>
        `)
      })}
    </div>
  `;
}

/**
 * Elimina un codigo de invitacion desde el panel de control. Lo invoca el
 * boton "Eliminar" de refrescarListaInvitaciones via data-action.
 */
export async function eliminarInvitacionAccion(codigo) {
  const resultado = await eliminarInvitacion(codigo);
  if (!resultado.ok) {
    showToast(resultado.mensaje);
    return;
  }
  showToast(`Código ${codigo} eliminado`);
  refrescarListaInvitaciones();
}

export function openProfileModal() {
  const store = getStore();
  const prod = store.productor || {};
  const org = store.organizacion || {};
  const initials = (prod.nombre || 'AP').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

  openModal({
    title: 'Mi cuenta y configuración de prueba',
    subtitle: 'Perfil activo, credenciales y control de datos locales.',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; gap: 14px; padding: 14px; background: #F8FAFC; border-radius: 12px; border: 1px solid #E2E8F0;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: #0F3D30; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800;">
            ${escapeHtml(initials)}
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 850; color: #0F3D30;">${escapeHtml(prod.nombre)}</div>
            <div style="font-size: 13px; color: #64748B;">${escapeHtml(prod.email)} · ${escapeHtml(prod.telefono || 'Sin teléfono')}</div>
            <div style="font-size: 12px; color: #065F46; font-weight: 700; margin-top: 3px;">ID Padrón: ${escapeHtml(prod.id || 'PROD-001')} · ${escapeHtml(prod.ubicacion || 'Península de Yucatán')}</div>
          </div>
        </div>
        <div style="font-size: 13px; color: #475569; line-height: 1.5;">
          <strong>Espacios vinculados actualmente:</strong>
          <ul style="margin: 6px 0 0 18px; padding: 0;">
            <li><strong>${escapeHtml(prod.apiarioPrincipal)}</strong> (${prod.numColmenas || 24} colmenas · ${prod.disponibleKg.toFixed(2)} kg en apiario)</li>
            <li><strong>${escapeHtml(org.nombre)}</strong> (${org.bodegaKg.toFixed(2)} kg en bodega)</li>
          </ul>
        </div>
        <div style="border-top: 1px solid #E2E8F0; padding-top: 12px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 12px; color: #64748B;">¿Quieres probar registrando una cuenta nueva desde cero?</span>
          <button type="button" class="btn-secondary btn-sm" data-action="navigate-to" data-close="modal" data-target="A01" data-auth-tab="registro">
            Crear nueva cuenta desde 0 kg →
          </button>
        </div>
      </div>
    `,
    primaryBtnText: 'Guardar y cerrar',
    onPrimary: () => closeModal(),
    secondaryBtnText: 'Cerrar'
  });
}

// ==========================================
// BEELIN: MASCOTA Y ASISTENTE 2D OFICIAL (SPRITES)
// ==========================================

// Varias poses se referian en todo el proyecto (tour, asistente, guias) pero
// nunca existio el archivo .png correspondiente en mockups/imgs/beelin/ -el
// nombre de la pose seguia siendo el correcto semanticamente (p. ej. "waving"
// en el saludo inicial), solo le faltaba una imagen real detras. Se
// remapean aqui, en un solo lugar, al archivo existente mas cercano, en vez
// de cambiar cada sitio donde se usa la pose.
const BEELIN_SPRITES = {
  waving: 'mockups/imgs/beelin/beelin-happy.png',
  pointing: 'mockups/imgs/beelin/beelin-teaching.png',
  teaching: 'mockups/imgs/beelin/beelin-teaching.png',
  sign: 'mockups/imgs/beelin/beelin-writing.png',
  ticket: 'mockups/imgs/beelin/beelin-ticket.png',
  flying: 'mockups/imgs/beelin/beelin-calm.png',
  happy: 'mockups/imgs/beelin/beelin-happy.png',
  asking: 'mockups/imgs/beelin/beelin-question.png',
  thanks: 'mockups/imgs/beelin/beelin-thanks.png',
  thumbsup: 'mockups/imgs/beelin/beelin-success.png',
  success: 'mockups/imgs/beelin/beelin-success.png',
  worried: 'mockups/imgs/beelin/beelin-warning.png',
  alert: 'mockups/imgs/beelin/beelin-alert.png',
  warning: 'mockups/imgs/beelin/beelin-warning.png',
  surprised: 'mockups/imgs/beelin/beelin-surprised.png',
  calm: 'mockups/imgs/beelin/beelin-calm.png',
  honey: 'mockups/imgs/beelin/beelin-honey.png',
  writing: 'mockups/imgs/beelin/beelin-writing.png',
  thinking: 'mockups/imgs/beelin/beelin-thinking.png',
  panic: 'mockups/imgs/beelin/beelin-panic.png',
  inspect: 'mockups/imgs/beelin/beelin-inspect.png',
  question: 'mockups/imgs/beelin/beelin-question.png'
};

export function renderBeelinAvatar(pose = 'waving', size = 64) {
  const src = BEELIN_SPRITES[pose] || BEELIN_SPRITES.happy;
  const h = Math.round(size * 0.88);
  return `
    <div class="beelin-avatar-frame beelin-pose-${escapeHtml(pose)}" style="display:flex; align-items:flex-end; justify-content:center; width:100%; height:100%;">
      <img src="${src}" alt="Beely - Asistente Apícola (${escapeHtml(pose)})" class="beelin-sprite-img" style="height:${h}px; width:auto; max-width:90%; max-height:90%; object-fit:contain; object-position:bottom center;" draggable="false" onerror="this.onerror=null; this.src='mockups/imgs/beelin/beelin-happy.png';" />
    </div>
  `;
}
/**
 * Renderizador activo de la guia. Se registra al abrir la guia para que el
 * cambio de pestaña pueda invocarse desde cualquier punto.
 */
let renderGuideContentActual = null;

export function switchGuideTab(newTab) {
  const modalBody = document.getElementById('modalBody');
  if (modalBody && renderGuideContentActual) {
    modalBody.innerHTML = renderGuideContentActual(newTab);
  }
}

export function openApicolaGuideModal(activeTab = 'productor') {
  const icons = CooperaLote.ICONS || {};
  const renderGuideContent = (tab) => {
    const guidePose = tab === 'productor' ? 'pointing' : tab === 'acopio' ? 'sign' : 'thumbsup';
    const beelinHeaderHtml = `
      <div class="apple-speech-card" style="margin-bottom: 18px;">
        <div class="apple-speech-avatar">
          <div class="apple-speech-cameo">
            ${renderBeelinAvatar(guidePose, 72)}
          </div>
        </div>
        <div class="apple-speech-content">
          <div class="apple-speech-tag">Guía Rápida · Beely</div>
          <p class="apple-speech-quote">
            "Todo tu proceso explicado en 3 pasos directos para que tu miel esté protegida y bien cobrada."
          </p>
        </div>
      </div>
    `;

    if (tab === 'acopio') {
      return `
        <div class="guide-modal-wrapper">
          ${beelinHeaderHtml}

          <div class="guide-tabs-bar">
            <button type="button" class="guide-tab-btn" data-action="switch-guide-tab" data-tab="productor">
              ${icons.leaf || '🌿'} 1. Para el Apicultor (Cosecha y Entrega)
            </button>
            <button type="button" class="guide-tab-btn active" data-action="switch-guide-tab" data-tab="acopio">
              ${icons.scale || '⚖️'} 2. Para Báscula y Centro de Acopio
            </button>
            <button type="button" class="guide-tab-btn" data-action="switch-guide-tab" data-tab="ventas">
              ${icons.tag || '🏷️'} 3. Trazabilidad QR y Exportación
            </button>
          </div>

          <div class="guide-timeline-grid">
            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">1</div>
                  <h4 class="guide-step-title">Pesaje en la plataforma del centro de acopio</h4>
                </div>
                <p class="guide-step-desc">
                  El apicultor llega con sus tambores o cubetas. Colocas el producto en la báscula de rampa. Se descuenta la tara del envase y se obtiene el <strong>peso neto real</strong> al instante.
                </p>
                <div class="guide-step-tips">
                  💡 <strong>Transparencia:</strong> Si existe diferencia con la remisión, se calcula en vivo y se genera una nota de aclaración compartida con el apicultor.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-primary" data-action="navigate-to" data-close="modal" data-role="organizacion" data-target="O03">
                Ver Báscula en Vivo →
              </button>
            </div>

            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">2</div>
                  <h4 class="guide-step-title">Prueba de Humedad en Campo</h4>
                </div>
                <p class="guide-step-desc">
                  Con el refractómetro óptico se analiza una gota de miel. Conviene verificar que tenga <strong>≤ 19.5% de humedad</strong> para evitar que fermente.
                </p>
                <div class="guide-step-tips">
                  🍯 La humedad medida en el refractómetro se registra con cada pesaje y queda visible en la ficha del lote.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-amber" data-action="navigate-to" data-close="modal" data-role="organizacion" data-target="O03">
                Revisar Refractómetro →
              </button>
            </div>

            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">3</div>
                  <h4 class="guide-step-title">Consolidación en Lote con Trazabilidad</h4>
                </div>
                <p class="guide-step-desc">
                  Las entregas aceptadas se integran en lotes homogéneos por floración (ej. Tajonal, Dzidzilché) identificados con clave única (ej. <code>LOT-2026-MAYAB-01</code>).
                </p>
                <div class="guide-step-tips">
                  📜 El padrón registra qué proporción aportó cada apicultor para que cada liquidación se calcule con los kilos reales.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-secondary" data-action="navigate-to" data-close="modal" data-role="organizacion" data-target="O04">
                Ver Lotes de Acopio →
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'ventas') {
      return `
        <div class="guide-modal-wrapper">
          ${beelinHeaderHtml}

          <div class="guide-tabs-bar">
            <button type="button" class="guide-tab-btn" data-action="switch-guide-tab" data-tab="productor">
              ${icons.leaf || '🌿'} 1. Para el Apicultor (Cosecha y Entrega)
            </button>
            <button type="button" class="guide-tab-btn" data-action="switch-guide-tab" data-tab="acopio">
              ${icons.scale || '⚖️'} 2. Para Báscula y Centro de Acopio
            </button>
            <button type="button" class="guide-tab-btn active" data-action="switch-guide-tab" data-tab="ventas">
              ${icons.tag || '🏷️'} 3. Trazabilidad QR y Exportación
            </button>
          </div>

          <div class="guide-timeline-grid">
            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">1</div>
                  <h4 class="guide-step-title">Contrato de Comercialización</h4>
                </div>
                <p class="guide-step-desc">
                  La cooperativa formaliza contratos con envasadores y compradores mayoristas en Europa, Norteamérica y México, acordando precio base en dólares o pesos.
                </p>
                <div class="guide-step-tips">
                  🚢 Cada lote declara su origen botánico para que el comprador pueda identificar de dónde viene la miel.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-primary" data-action="navigate-to" data-close="modal" data-role="comercial" data-target="V01">
                Ver Contratos Comerciales →
              </button>
            </div>

            <div class="guide-step-card">
              <div>
                <div class="guide-step-card-header">
                  <div class="guide-step-circle">2</div>
                  <h4 class="guide-step-title">Código QR en la Etiqueta Final</h4>
                </div>
                <p class="guide-step-desc">
                  Cada frasco o contenedor exportado cuenta con un código QR que cualquier consumidor puede escanear con la cámara de su teléfono para ver la historia completa.
                </p>
                <div class="guide-step-tips">
                  🔍 Muestra el apiario de origen, fecha de extracción, análisis de laboratorio y el rostro de los apicultores socios.
                </div>
              </div>
              <button type="button" class="guided-card-btn guided-btn-amber" data-action="navigate-to" data-close="modal" data-target="C01b">
                Ver Frasco con QR →
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="guide-modal-wrapper">
        ${beelinHeaderHtml}

        <div class="guide-tabs-bar">
          <button type="button" class="guide-tab-btn active" data-action="switch-guide-tab" data-tab="productor">
            ${icons.leaf || '🌿'} 1. Para el Apicultor (Cosecha y Entrega)
          </button>
          <button type="button" class="guide-tab-btn" data-action="switch-guide-tab" data-tab="acopio">
            ${icons.scale || '⚖️'} 2. Para Báscula y Centro de Acopio
          </button>
          <button type="button" class="guide-tab-btn" data-action="switch-guide-tab" data-tab="ventas">
            ${icons.tag || '🏷️'} 3. Trazabilidad QR y Exportación
          </button>
        </div>

        <div class="guide-offline-banner">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
          <div style="font-size: 13.5px; line-height: 1.45;">
            <strong>¿Estás en el monte sin señal de celular?</strong>
            <div style="color: #047857; margin-top: 2px;">No te preocupes. Puedes anotar tus cosechas y preparar tus notas de entrega. Todo se guarda seguro en tu teléfono y se envía automáticamente en cuanto vuelvas a tener red o wifi.</div>
          </div>
        </div>

        <div class="guide-timeline-grid">
          <div class="guide-step-card">
            <div>
              <div class="guide-step-card-header">
                <div class="guide-step-circle">1</div>
                <h4 class="guide-step-title">Anota tu Cosecha en el Apiario</h4>
              </div>
              <p class="guide-step-desc">
                Al terminar de centrifugar tus bastidores, anotas cuántos kilos sacaste. Si tienes guantes puestos, usa los botones grandes <strong>+25 kg</strong> o <strong>+50 kg</strong>.
              </p>
              <div class="guide-step-tips">
                🍯 <strong>Resultado:</strong> Tus kilos se suman a tu balance personal y quedan registrados en tu celular.
              </div>
            </div>
            <button type="button" class="guided-card-btn guided-btn-primary" data-action="navigate-to" data-close="modal" data-role="productor" data-target="P02">
              Anotar Cosecha Ahora →
            </button>
          </div>

          <div class="guide-step-card">
            <div>
              <div class="guide-step-card-header">
                <div class="guide-step-circle">2</div>
                <h4 class="guide-step-title">Prepara tu Entrega con Folio</h4>
              </div>
              <p class="guide-step-desc">
                Cuando vayas a subir los tambos a la camioneta, genera tu <strong>Nota de Entrega foliada</strong>. El chofer lleva el folio y el centro de acopio ya sabe que vas en camino.
              </p>
              <div class="guide-step-tips">
                🚚 <strong>Seguridad:</strong> El folio (ej. <code>ENT-2026-016</code>) evita que se confunda tu miel con la de otros compañeros.
              </div>
            </div>
            <button type="button" class="guided-card-btn guided-btn-amber" data-action="navigate-to" data-close="modal" data-role="productor" data-target="P03">
              Preparar Entrega →
            </button>
          </div>

          <div class="guide-step-card">
            <div>
              <div class="guide-step-card-header">
                <div class="guide-step-circle">3</div>
                <h4 class="guide-step-title">Recibe tu Ticket de Báscula</h4>
              </div>
              <p class="guide-step-desc">
                En el centro de acopio pesan tus tambos frente a ti y miden la humedad. Recibes tu comprobante sellado y tus kilos quedan listos para liquidación.
              </p>
              <div class="guide-step-tips">
                ⚖️ <strong>Cuentas claras:</strong> Nunca se pierden kilos; si hay merma, queda asentada en acuerdo mutuo.
              </div>
            </div>
            <button type="button" class="guided-card-btn guided-btn-secondary" data-action="navigate-to" data-close="modal" data-role="productor" data-target="P04">
              Ver Mis Comprobantes →
            </button>
          </div>
        </div>
      </div>
    `;
  };

  openModal({
    title: '🧭 Guía Paso a Paso para el Apicultor',
    subtitle: 'Conoce en 3 pasos sencillos cómo mover tu miel desde la colmena hasta tu comprobante oficial.',
    contentHtml: renderGuideContent(activeTab),
    primaryBtnText: '¡Entendido, volver a la aplicación!',
    onPrimary: () => closeModal(),
    secondaryBtnText: 'Cerrar'
  });

  renderGuideContentActual = renderGuideContent;
}

// Base de Conocimiento de Pasos Contextuales de Beely
export const BEELIN_CONTEXT_HELP = {
  'A01': {
    pose: 'waving',
    bubble: '¡Hola! Soy Beely 🐝 Puedes iniciar sesión o tocar "Crear cuenta nueva" para registrarte desde cero.',
    title: 'Acceso y Creación de Cuenta',
    steps: [
      'Si es tu primera vez, toca la pestaña "Crear cuenta nueva" arriba del formulario.',
      'Escribe tu nombre, teléfono o correo, el nombre de tu apiario y marca "Iniciar desde 0.00 kg".',
      'Si ya tienes cuenta registrada, ingresa tu correo o teléfono y toca "Entrar a mis espacios".'
    ],
    actionLabel: 'Crear cuenta nueva',
    actionScreen: 'A01'
  },
  'A02': {
    pose: 'pointing',
    bubble: '¡Elige tu espacio! Toca "Mi producción" si vas a registrar miel de tus colmenas.',
    title: 'Tus Espacios de Trabajo',
    steps: [
      'Cada tarjeta verde representa un área operativa vinculada a tu cuenta.',
      'Si eres apicultor, toca "Abrir espacio" en "Mi producción" para anotar tu cosecha.',
      'Si operas en el centro de acopio o báscula, abre el espacio de la Cooperativa.'
    ],
    actionLabel: 'Abrir Mi Producción',
    actionScreen: 'P01',
    actionRole: 'productor'
  },
  'P01': {
    pose: 'flying',
    bubble: '¡Aquí está tu miel! Mira tu número grande: esos son tus kilos listos.',
    title: 'Tu Resumen de Miel en Apiario',
    steps: [
      'Mira el número grande del centro: son los kilos de miel que tienes listos en tus tambos.',
      'Paso 1: Si cosechaste hoy, toca el botón verde "+ Anotar mi cosecha".',
      'Paso 2: Si ya vas a llevar miel a la cooperativa, toca "Preparar mi entrega".'
    ],
    actionLabel: 'Anotar mi cosecha',
    actionScreen: 'P02'
  },
  'P02': {
    pose: 'sign',
    bubble: '¿Tienes guantes puestos? Usa los botones grandes +25kg o +50kg para no batallar.',
    title: 'Cómo anotar tu cosecha',
    steps: [
      'Paso 1: Toca los botones de +25 kg o +50 kg para sumar tus kilos sin teclear.',
      'Paso 2: Confirma la fecha y la floración (Tajonal o Dzidzilché).',
      'Paso 3: Toca "Sellar ticket". Aunque no haya señal en el monte, tus kilos quedan guardados en tu celular.'
    ],
    actionLabel: 'Volver a mi resumen',
    actionScreen: 'P01'
  },
  'P03': {
    pose: 'sign',
    bubble: 'Genera tu nota con folio antes de subir los tambos a la camioneta.',
    title: 'Preparar tu viaje a la báscula',
    steps: [
      'Paso 1: Elige cuántos kilos vas a llevar hoy al centro de acopio.',
      'Paso 2: Anota quién maneja la camioneta para que lleve su comprobante.',
      'Paso 3: Toca "Generar Nota". En la báscula te recibirán con ese folio y nadie confunde tu miel.'
    ],
    actionLabel: 'Ver Báscula de Acopio',
    actionScreen: 'O03',
    actionRole: 'organizacion'
  },
  'P04': {
    pose: 'thumbsup',
    bubble: 'Aquí guardas todos tus recibos de báscula sellados por la cooperativa.',
    title: 'Tus comprobantes oficiales',
    steps: [
      'Cada fila es una entrega que te pesaron en la cooperativa.',
      'Puedes ver la fecha, los kilos netos y el resultado del refractómetro.',
      'Toca "Ver comprobante" en cualquier renglón para ver tu ticket sellado.'
    ],
    actionLabel: 'Ir a mi resumen',
    actionScreen: 'P01'
  },
  'C02': {
    pose: 'sign',
    bubble: 'Aquí están los registros capturados sin señal, guardados en este dispositivo.',
    title: 'Cola Local sin Conexión',
    steps: [
      'Cada tarjeta es un registro provisional capturado mientras no había red.',
      'Revisa los datos antes de confirmar su envío o resolver un pendiente.',
      'Los registros se conservan en este dispositivo hasta que los proceses.'
    ],
    actionLabel: 'Ir a mi resumen',
    actionScreen: 'P01'
  },
  'O01': {
    pose: 'pointing',
    bubble: 'Este es el centro de acopio. Aquí controlamos los kilos que entran y salen de la bodega.',
    title: 'Panel del Centro de Acopio',
    steps: [
      'Aquí ves cuántos kilos totales de miel hay guardados en bodega.',
      'Toca "Recibir en báscula" para pesar a los apicultores que van llegando.',
      'Toca "Formar lote" para agrupar varias entregas de la misma floración.'
    ],
    actionLabel: 'Ir a Báscula en Rampa',
    actionScreen: 'O03'
  },
  'O03': {
    pose: 'sign',
    bubble: 'En la báscula pesamos el tambo y medimos que la humedad sea menor a 19.5%.',
    title: 'Báscula y Refractómetro en Acopio',
    steps: [
      'Paso 1: Coloca el tambo en la báscula, descuenta la tara y obtén el peso neto.',
      'Paso 2: Con el refractómetro revisa que la humedad sea menor a 19.5% según el criterio de la organización.',
        'Paso 3: Toca "Confirmar pesaje" para emitir el comprobante y registrar los kilos.'
    ],
    actionLabel: 'Ver Lotes de Venta',
    actionScreen: 'O04'
  },
  'O04': {
    pose: 'pointing',
    bubble: 'Aquí agrupamos la miel de varios apicultores para armar lotes con trazabilidad.',
    title: 'Formación de Lotes con Trazabilidad',
    steps: [
        'Juntamos entregas de la misma floración en un lote con trazabilidad.',
      'Cada apicultor conserva su porcentaje exacto de participación.',
      'Al vender el lote, la liquidación se calcula automáticamente y con transparencia.'
    ],
    actionLabel: 'Ver Panel de Ventas',
    actionScreen: 'V01',
    actionRole: 'comercial'
  },
  'O02': {
    pose: 'waving',
    bubble: 'Este es el padrón de socios apicultores con sus aportaciones y apiarios.',
    title: 'Directorio de Productores Apícolas',
    steps: [
      'Consulta la lista de apicultores activos en la cooperativa.',
      'Revisa los kilos históricos aportados por cada socio.',
      'Toca "Ver ficha" para ver la constancia de padrón de cualquier apicultor.'
    ],
    actionLabel: 'Ir a Báscula',
    actionScreen: 'O03'
  },
  'O05': {
    pose: 'sign',
    bubble: 'Aquí llevas el balance en bodega: entradas, salidas, ajustes y existencias.',
    title: 'Control de Inventario (Kardex)',
    steps: [
      'Revisa los kilos disponibles y comprometidos en la bodega de la organización.',
      'Consulta el desglose de movimientos por lote y fecha.',
      'Si hubo una merma o muestreo, usa "Registrar ajuste" indicando el motivo.'
    ],
    actionLabel: 'Ver Lotes',
    actionScreen: 'O04'
  },
  'O06': {
    pose: 'pointing',
    bubble: 'Adjunta comprobantes, fotos o informes que respalden los lotes y recepciones.',
    title: 'Evidencias Documentales',
    steps: [
      'Selecciona el lote o la recepción a la que pertenece el archivo.',
      'Indica el tipo de documento y una descripción breve.',
      'Recuerda que los documentos son privados y "Revisado" no significa certificación.'
    ],
    actionLabel: 'Ver Lotes',
    actionScreen: 'O04'
  },
  'C03a': {
    pose: 'sign',
    bubble: 'Consulta y exporta los cortes de entregas, inventario y actividad comercial.',
    title: 'Reportes y Balances Operativos',
    steps: [
      'Elige el periodo y el tipo de corte que necesitas revisar.',
      'Verifica las cifras de entradas, salidas y existencias al corte.',
      'Descarga el archivo CSV o imprime el resumen en PDF para tu archivo.'
    ],
    actionLabel: 'Ver Bitácora',
    actionScreen: 'C03b'
  },
  'C03b': {
    pose: 'thumbsup',
    bubble: 'Esta bitácora guarda en orden cada operación registrada en el espacio.',
    title: 'Historial de Operaciones',
    steps: [
      'Consulta quién hizo cada movimiento, la fecha y el folio relacionado.',
      'Filtra por tipo de operación para auditar entregas, lotes o despachos.',
      'Cada operación de negocio deja un registro verificable en este historial.'
    ],
    actionLabel: 'Ver Reportes',
    actionScreen: 'C03a'
  },
  'V01': {
    pose: 'flying',
    bubble: 'Aquí se gestionan los pedidos y contratos con compradores de Europa y México.',
    title: 'Comercialización y Ventas',
    steps: [
      'Revisa los acuerdos comerciales por toneladas de miel pura.',
      'Consulta el precio pactado por kilo y los embarques programados.',
      'Toca "Trazabilidad" para ver el código QR que va en cada frasco.'
    ],
    actionLabel: 'Ver Frasco con QR',
    actionScreen: 'C01b'
  },
  'V02': {
    pose: 'pointing',
    bubble: 'Aquí está la cartera de empresas envasadoras y clientes comerciales.',
    title: 'Directorio de Compradores',
    steps: [
      'Revisa los envasadores nacionales e internacionales registrados.',
      'Consulta los pedidos activos y el contacto de compras.',
      'Toca "+ Registrar nuevo comprador" para dar de alta un cliente nuevo.'
    ],
    actionLabel: 'Ver Contratos',
    actionScreen: 'V03'
  },
  'V03': {
    pose: 'sign',
    bubble: 'Formaliza pedidos de compra con precio por kilo y fecha de embarque pactada.',
    title: 'Contratos de Compraventa',
    steps: [
      'Revisa los acuerdos comerciales vigentes con clientes mayoristas.',
      'Comprueba el volumen comprometido y el estatus de anticipos.',
      'Asegura que los lotes asignados cumplan con las especificaciones del cliente.'
    ],
    actionLabel: 'Ver Lotes Disponibles',
    actionScreen: 'V05'
  },
  'V04': {
    pose: 'pointing',
    bubble: 'Registra un nuevo pedido comercial y asigna el volumen comprometido del lote disponible.',
    title: 'Registro de Pedidos y Despacho',
    steps: [
      'Selecciona el cliente comprador y la presentación acordada.',
        'Verifica que los kilos solicitados no superen el inventario disponible en bodega.',
      'Cada lote conserva el registro de sus entregas de origen.'
    ],
    actionLabel: 'Ver Panel Comercial',
    actionScreen: 'V01'
  },
  'V05': {
    pose: 'pointing',
    bubble: 'Catálogo de miel en bodega lista para despachar a pedidos confirmados.',
    title: 'Inventario de Lotes Disponibles',
    steps: [
      'Revisa los tambos listos clasificados por floración y humedad.',
      'Verifica la evidencia documental registrada por la organización.',
      'Registra la salida física vinculada al pedido comercial.'
    ],
    actionLabel: 'Crear Contrato',
    actionScreen: 'V03'
  },
  'V06': {
    pose: 'thumbsup',
    bubble: 'Registra los pagos recibidos de tus clientes sin alterar las existencias de miel.',
    title: 'Cobranza y Liquidaciones',
    steps: [
      'Selecciona el pedido comercial con saldo pendiente por cobrar.',
      'Anota el monto recibido en pesos y la referencia del pago.',
      'El cobro actualiza el saldo financiero del pedido sin mover el inventario.'
    ],
    actionLabel: 'Ver Pedidos',
    actionScreen: 'V03'
  },
  'C01a': {
    pose: 'pointing',
    bubble: 'Elige qué datos declarados por la organización se mostrarán al escanear el código QR.',
    title: 'Configurar y Compartir Lote',
    steps: [
      'Selecciona el lote que deseas compartir mediante enlace o código QR.',
      'Revisa los campos públicos autorizados (sin datos personales ni precios internos).',
      'Abre la vista pública para comprobar cómo la verá la persona compradora.'
    ],
    actionLabel: 'Ver Consulta Pública',
    actionScreen: 'C01b'
  },
  'C01': {
    pose: 'sign',
    bubble: 'Esta es la página pública donde el cliente escanea el QR de su frasco.',
    title: 'Portal Público de Trazabilidad',
    steps: [
      'Cualquier persona que compre un frasco puede escanear su código.',
      'Muestra el origen de la miel, el municipio y las flores declaradas.',
      'Presenta la información declarada por la organización sin exponer datos personales.'
    ],
    actionLabel: 'Ver Frasco Interactivo',
    actionScreen: 'C01b'
  },
  'C01b': {
    pose: 'thumbsup',
    bubble: '¡Mira el frasco final! Cualquier cliente en el mundo puede ver tu nombre con el QR.',
    title: 'Trazabilidad Pública para el Consumidor',
    steps: [
      'Este es el frasco que ve el comprador en la tienda o supermercado.',
      'Al escanear el código QR con su celular, ve tu apiario y las flores (Tajonal, Dzidzilché).',
        'También ve el informe de laboratorio que declara la organización, que no constituye certificación.'
    ],
    actionLabel: 'Volver a Mi Producción',
    actionScreen: 'P01',
    actionRole: 'productor'
  },
  'G01': {
    pose: 'pointing',
    bubble: 'Configuración general de la cooperativa, normas sanitarias y parámetros.',
    title: 'Gestión y Configuración del Espacio',
    steps: [
      'Revisa los datos fiscales y registro oficial de la organización.',
      'Configura los límites máximos permitidos de humedad en báscula (ej. 19.5%).',
      'Administra las políticas de liquidación y retenciones de la cooperativa.'
    ],
    actionLabel: 'Ver Equipo y Roles',
    actionScreen: 'G02'
  },
  'G02': {
    pose: 'worried',
    bubble: 'Aquí se gestionan los integrantes de la cooperativa y sus permisos de acceso.',
    title: 'Directorio de Personal y Permisos',
    steps: [
      'Revisa qué personas operan la báscula, bodega o facturación.',
      'Toca "+ Invitar integrante" para dar de alta un nuevo miembro de equipo.',
      'Define qué funciones operativas puede realizar cada persona.'
    ],
    actionLabel: 'Volver a Organización',
    actionScreen: 'O01',
    actionRole: 'organizacion'
  }
};

export function openBeelinHelp(screenCode) {
  const currentScreen = screenCode || (CooperaLote.appState?.currentScreen || 'P01');
  const helpData = BEELIN_CONTEXT_HELP[currentScreen] || BEELIN_CONTEXT_HELP['P01'];
  const pose = helpData.pose || 'pointing';

  openModal({
    title: helpData.title,
    subtitle: 'Orientación paso a paso con Beely',
    contentHtml: `
      <div class="apple-help-dialog">
        <!-- Tarjeta principal de Beely: Diálogo claro con contraste elevado -->
        <div class="apple-speech-card">
          <div class="apple-speech-avatar">
            <div class="apple-speech-cameo">
              ${renderBeelinAvatar(pose, 76)}
            </div>
          </div>
          <div class="apple-speech-content">
            <div class="apple-speech-tag">Beely te orienta</div>
            <p class="apple-speech-quote">
              "${escapeHtml(helpData.bubble)}"
            </p>
          </div>
        </div>

        <!-- Pasos clave limpios y concisos estilo tarjetas iOS / macOS -->
        <div class="apple-steps-section">
          <div class="apple-steps-label">Pasos para continuar</div>
          <div class="apple-steps-list">
            ${helpData.steps.map((st, i) => `
              <div class="apple-step-row">
                <span class="apple-step-num">${i + 1}</span>
                <span class="apple-step-text">${escapeHtml(st)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Acciones directas -->
        <div class="apple-dialog-actions">
          ${helpData.actionLabel ? `
            <button type="button" class="apple-action-primary" data-action="navigate-to" data-close="modal" data-target="${helpData.actionScreen}" data-role="${helpData.actionRole || ''}">
              ${escapeHtml(helpData.actionLabel)}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          ` : ''}
          <button type="button" class="apple-action-secondary" data-action="open-guide" data-close="modal">
            Ver guía de 3 pasos
          </button>
        </div>
      </div>
    `,
    primaryBtnText: 'Entendido',
    onPrimary: () => closeModal(),
    secondaryBtnText: 'Cerrar'
  });
}

export function toggleBeelinAssistant() {
  openBeelinHelp();
}

export function updateBeelinContext(screenCode) {
  const bubbleText = document.getElementById('beelinBubbleText');
  const bubble = document.getElementById('beelinSpeechBubble');
  const container = document.getElementById('beelinAvatarContainer');
  const helpData = BEELIN_CONTEXT_HELP[screenCode] || BEELIN_CONTEXT_HELP['P01'];
  const pose = helpData?.pose || 'waving';

  if (bubbleText && helpData) {
    bubbleText.textContent = helpData.bubble;
  }
  if (bubble) {
    bubble.style.display = 'block';
  }
  if (container) {
    container.innerHTML = renderBeelinAvatar(pose, 68);
  }
}

export function openAjusteModal() {
  openModal({
    title: 'Registrar ajuste de inventario',
    subtitle: 'Ajuste auditado por merma, muestreo o calibración en tanques.',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label" for="ajusteTipo">Tipo de ajuste</label>
          <select id="ajusteTipo" class="form-control">
            <option>Merma por decantación / filtrado</option>
            <option>Toma de muestra para laboratorio externo</option>
            <option>Corrección de pesaje en tanque</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="ajusteKg">Cantidad a ajustar (kg)</label>
          <input type="number" id="ajusteKg" class="form-control" value="1.50" step="0.01">
        </div>
      </div>
    `,
    primaryBtnText: 'Registrar ajuste en bitácora',
    onPrimary: () => {
      closeModal();
      showToast('Ajuste registrado en la bitácora inmutable');
    }
  });
}

export function openNewProductorModal() {
  openModal({
    title: 'Registrar productor en el padrón',
    subtitle: 'Registrar a una persona en el padrón identifica sus entregas, pero no le concede acceso automático al sistema (sistema.md §2 y §6 O02).',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label" for="newProdName">Nombre o razón social <span class="req">*</span></label>
          <input type="text" id="newProdName" class="form-control" placeholder="Ej. Productor 03" value="">
        </div>
        <div class="form-group">
          <label class="form-label" for="newProdLoc">Procedencia (Municipio) <span class="req">*</span></label>
          <select id="newProdLoc" class="form-control">
            <option value="Othón P. Blanco" selected>Othón P. Blanco</option>
            <option value="Bacalar">Bacalar</option>
            <option value="Felipe Carrillo Puerto">Felipe Carrillo Puerto</option>
            <option value="José María Morelos">José María Morelos</option>
          </select>
        </div>
      </div>
    `,
    primaryBtnText: 'Guardar en padrón',
    onPrimary: () => {
      const nameInput = document.getElementById('newProdName');
      const locInput = document.getElementById('newProdLoc');
      const nombre = nameInput?.value.trim() || '';
      const ubicacion = locInput?.value || 'Othón P. Blanco';

      // Pasa por la operacion de dominio (valida, genera folio seguro y deja
      // rastro en la bitacora) en vez de escribir el estado directo desde la
      // pantalla, que es justo lo que ARQUITECTURA-TECNICA.md prohibe.
      const resultado = registrarProductor(CooperaLote.domain.repo, { nombre, ubicacion });
      if (!resultado.ok) {
        showToast(resultado.error.mensaje);
        return;
      }

      closeModal();
      showToast(`Productor ${resultado.valor.nombre} (${resultado.valor.id}) dado de alta en el padrón (sin acceso automático al sistema).`);
      renderCurrentScreen();
    }
  });
}

export function openVincularProductorModal(prodId) {
  const store = getStore();
  const prod = (store.organizacion.productoresList || []).find(p => p.id === prodId);
  if (!prod) return;

  openModal({
    title: `Vincular acceso del productor · ${prod.id}`,
    subtitle: 'Revisa la persona, el espacio y el alcance de registros que podrá consultar antes de confirmar (sistema.md §6 O02).',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="background: var(--surface-alt); border: 1px solid var(--line); border-radius: 10px; padding: 14px;">
          <div style="font-size: 13px; margin-bottom: 6px;"><strong>Persona en padrón:</strong> ${escapeHtml(prod.nombre)} (${escapeHtml(prod.id)})</div>
          <div style="font-size: 13px; margin-bottom: 6px;"><strong>Organización:</strong> ${escapeHtml(store.organizacion.nombre)}</div>
          <div style="font-size: 13px; color: #163C35;"><strong>Registros que podrá consultar:</strong> Únicamente sus entregas remitidas, comprobantes propios y su aportación en lotes colectivos. No verá inventarios colectivos, contactos ni ventas de otros miembros.</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="vincularEmailInput">Correo electrónico de la cuenta del productor <span class="req">*</span></label>
          <input type="email" id="vincularEmailInput" class="form-control" placeholder="productor@ejemplo.mx" value="${escapeHtml(prod.email || '')}">
        </div>
      </div>
    `,
    primaryBtnText: 'Confirmar vinculación de acceso',
    onPrimary: () => {
      const email = (document.getElementById('vincularEmailInput')?.value || '').trim() || 'productor@ejemplo.mx';
      prod.accesoVinculado = true;
      prod.estado = 'Cuenta vinculada';
      prod.email = email;
      saveStore(store);
      closeModal();
      showToast(`Acceso vinculado para ${prod.nombre} (${email}).`);
      renderCurrentScreen();
    }
  });
}

export function openProductorFichaModal(prodId) {
  const store = getStore();
  const prod = (store.organizacion.productoresList || []).find(p => p.id === prodId) || {
    id: prodId,
    nombre: 'Productor 01',
    ubicacion: 'Othón P. Blanco',
    aportacionKg: 100.00,
    estado: 'Activo',
    accesoVinculado: true
  };

  openModal({
    title: `Ficha de productor · ${prod.nombre}`,
    subtitle: `Identificador en padrón: ${prod.id}`,
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${escapeHtml(prod.id)}</div>
              <div class="ticket-date">Procedencia: ${escapeHtml(prod.ubicacion)}</div>
            </div>
            <span class="badge ${prod.accesoVinculado ? 'badge-success' : 'badge-warning'}">
              ${prod.accesoVinculado ? 'Acceso vinculado' : 'Sólo en padrón'}
            </span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Nombre registrado:</span>
            <span class="value" style="color: var(--jade-selva); font-weight: 750;">${escapeHtml(prod.nombre)}</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Aportación acumulada:</span>
            <span class="value" style="font-size: 17px; font-weight: 800;">${(prod.aportacionKg || 0).toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Alcance de información:</span>
            <span class="value">Entregas propias y aportaciones autorizadas</span>
          </div>
        </div>
      </div>
    `,
    primaryBtnText: 'Cerrar ficha'
  });
}

export function openNewClienteModal() {
  openModal({
    title: 'Registrar nuevo comprador o cliente',
    subtitle: 'Alta en el catálogo de comercialización y contratos.',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label" for="newCliName">Razón social o Empresa <span class="req">*</span></label>
          <input type="text" id="newCliName" class="form-control" placeholder="Ej. Distribuidora Orgánica de México" value="">
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div class="form-group">
            <label class="form-label" for="newCliType">Tipo de comprador</label>
            <select id="newCliType" class="form-control">
              <option>Envasador Nacional</option>
              <option>Tienda Gourmet / Orgánica</option>
              <option>Comprador Internacional</option>
              <option>Distribuidor Regional</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="newCliCity">Ciudad / País</label>
            <input type="text" id="newCliCity" class="form-control" placeholder="Ej. Guadalajara, Jal." value="">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="newCliContact">Contacto principal</label>
          <input type="text" id="newCliContact" class="form-control" placeholder="Ej. Lic. Laura Mendoza" value="">
        </div>
      </div>
    `,
    primaryBtnText: 'Registrar en cartera',
    onPrimary: () => {
      const nameInput = document.getElementById('newCliName');
      const typeInput = document.getElementById('newCliType');
      const cityInput = document.getElementById('newCliCity');
      const contactInput = document.getElementById('newCliContact');
      const name = nameInput?.value.trim() || 'Nuevo Cliente';
      const store = getStore();
      const newId = `CLI-${String((store.organizacion.clientesList?.length || 0) + 1).padStart(3, '0')}`;
      if (!store.organizacion.clientesList) store.organizacion.clientesList = [];
      store.organizacion.clientesList.push({
        id: newId,
        nombre: name,
        tipo: typeInput?.value || 'Envasador Nacional',
        contacto: contactInput?.value || 'Contacto Comercial',
        ciudad: cityInput?.value || 'México',
        pedidosActivos: 0,
        saldoPorCobrar: 0
      });
      saveStore(store);
      closeModal();
      showToast(`¡Cliente ${name} (${newId}) registrado con éxito!`);
      renderCurrentScreen();
    }
  });
}

export function openInviteMemberModal() {
  openModal({
    title: 'Invitar integrante al equipo',
    subtitle: 'Asignar acceso y funciones operativas dentro del espacio.',
    contentHtml: `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label" for="newMemName">Nombre del integrante <span class="req">*</span></label>
          <input type="text" id="newMemName" class="form-control" placeholder="Ej. Andrés Pech May" value="">
        </div>
        <div class="form-group">
          <label class="form-label" for="newMemEmail">Correo electrónico <span class="req">*</span></label>
          <input type="email" id="newMemEmail" class="form-control" placeholder="correo@cooperalote.mx" value="">
        </div>
        <div class="form-group">
          <label class="form-label" for="newMemRole">Rol en la cooperativa <span class="req">*</span></label>
          <select id="newMemRole" class="form-control">
            <option value="Operador de Báscula">Operador de Báscula y Rampa de Acopio</option>
            <option value="Responsable de Almacén">Responsable de Almacén y Lotes</option>
            <option value="Comercialización">Comercialización y Facturación</option>
            <option value="Auditor Sanitario">Auditor Sanitario / Control de Calidad</option>
          </select>
        </div>
      </div>
    `,
    primaryBtnText: 'Enviar invitación',
    onPrimary: () => {
      const nameInput = document.getElementById('newMemName');
      const emailInput = document.getElementById('newMemEmail');
      const roleInput = document.getElementById('newMemRole');
      const name = nameInput?.value.trim() || 'Nuevo Integrante';
      const email = emailInput?.value.trim() || 'correo@cooperalote.mx';
      const role = roleInput?.value || 'Operador de Báscula';
      const store = getStore();
      if (!store.organizacion.equipoList) store.organizacion.equipoList = [];
      store.organizacion.equipoList.push({
        nombre: name,
        correo: email,
        rol: role,
        alcance: 'Operaciones asignadas'
      });
      saveStore(store);
      closeModal();
      showToast(`¡Invitación enviada a ${email} para el rol de ${role}!`);
      renderCurrentScreen();
    }
  });
}

export function openViewTicketModal({ folio, fecha, tipo, kg, origen, sello = 'Certificado' }) {
  openModal({
    title: 'Comprobante Oficial de Báscula',
    subtitle: `Registro digital inmutable · Folio ${folio}`,
    contentHtml: `
      <div class="ticket-receipt" style="margin-bottom: 0;">
        <div class="ticket-header">
          <div>
            <div class="ticket-folio">${escapeHtml(folio)}</div>
            <div class="ticket-date">${escapeHtml(fecha)} · Báscula del centro de acopio</div>
          </div>
          <div class="glyph-seal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>
            <span>${escapeHtml(sello)}</span>
          </div>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Tipo de movimiento:</span>
          <span class="value">${escapeHtml(tipo)}</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Kilos netos acreditados:</span>
          <span class="value" style="color: var(--jade-selva); font-size: 19px; font-weight: 800;">${kg.toFixed(2)} kg</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Procedencia:</span>
          <span class="value">${escapeHtml(origen)}</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Folio del registro:</span>
          <span class="value" style="font-family: var(--font-mono); font-size: 11px; color: var(--muted);">${escapeHtml(folio)}</span>
        </div>
      </div>
    `,
    primaryBtnText: 'Imprimir comprobante',
    onPrimary: () => {
      window.print();
    },
    secondaryBtnText: 'Cerrar'
  });
}

export function openLabCertModal(certCode) {
  openModal({
    title: 'Informe de Revisión y Evidencia Documental',
    subtitle: `Informe declarado por la organización · Folio ${certCode}`,
    contentHtml: `
      <div class="ticket-receipt" style="margin-bottom: 0;">
        <div class="ticket-header">
          <div>
            <div class="ticket-folio">${certCode}</div>
            <div class="ticket-date">Inspección de Lote · Criterio técnico de la organización</div>
          </div>
          <div class="glyph-seal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span>Informado</span>
          </div>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Humedad declarada:</span>
          <span class="value" style="color: #10B981; font-weight: 750;">18.2%</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Origen botánico declarado:</span>
          <span class="value">Multiflora Silvestre (Tajonal / Dzidzilché)</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Alcance del documento:</span>
          <span class="value">Documento declarado por la organización. No constituye certificación.</span>
        </div>
      </div>
    `,
    primaryBtnText: 'Descargar informe PDF',
    onPrimary: () => {
      showToast('Descargando informe declarado por la organización...');
      closeModal();
    },
    secondaryBtnText: 'Cerrar'
  });
}

export function toggleMobileSheet(force) {
  const backdrop = document.getElementById('mobileSheetBackdrop');
  const sheet = document.getElementById('mobileTabsSheet');
  const list = document.getElementById('mobileSheetTabsList');
  const title = document.getElementById('mobileSheetTitle');
  const isOpen = sheet?.classList.contains('is-open');
  const targetState = typeof force === 'boolean' ? force : !isOpen;

  if (targetState) {
    const nav = getRoleNav();
    const state = getAppState();
    const roleConfig = nav[state.currentRole] || nav.productor;
    if (title) title.textContent = `Pantallas de ${roleConfig.roleTitle}`;
    if (list) {
      list.innerHTML = roleConfig.items.map(item => `
        <button type="button" class="navbar-dropdown-item ${item.id === state.currentScreen ? 'active' : ''}" data-action="navigate-to" data-target="${item.id}" data-close="mobile-sheet" style="padding: 10px 14px; font-size: 14px;">
          <span style="display: inline-flex; align-items: center; color: #0F3D30;">${item.icon}</span>
          <div>
            <div style="font-weight: 750;">${escapeHtml(item.title)}</div>
            <div style="font-size: 12px; color: #64748B;">${escapeHtml(item.desc)}</div>
          </div>
        </button>
      `).join('');
    }
    backdrop?.classList.add('is-open');
    sheet?.classList.add('is-open');
  } else {
    backdrop?.classList.remove('is-open');
    sheet?.classList.remove('is-open');
  }
}

export function toggleUserMenu() {
  const dropdown = document.getElementById('navbarUserDropdown');
  const btn = document.getElementById('navbarUserBtn');
  if (!dropdown) return;
  const isOpen = dropdown.classList.toggle('is-open');
  btn?.setAttribute('aria-expanded', String(isOpen));
}

export function logout() {
  document.getElementById('navbarUserDropdown')?.classList.remove('is-open');
  openModal({
    title: '¿Cerrar sesión en CooperaLote?',
    subtitle: 'Podrás volver a ingresar con tu cuenta o registrar un nuevo productor.',
    contentHtml: `<p style="margin: 0; color: #475569;">Tus cosechas, entregas y lotes registrados quedan guardados de forma segura en este dispositivo.</p>`,
    primaryBtnText: 'Sí, salir a la pantalla de acceso',
    onPrimary: () => {
      closeModal();
      CooperaLote.reiniciarHistorialNavegacion?.();
      setRole('acceso');
      navigateTo('A01');
      showToast('Sesión cerrada correctamente');
    }
  });
}

// ==========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ==========================================

export function adjustStepper(inputId, delta) {
  const input = document.getElementById(inputId);
  if (!input) return;
  let current = parseFloat(input.value) || 0;
  current = Math.max(0.5, current + delta);
  input.value = current.toFixed(1);
}

export function setStepperVal(inputId, val) {
  const input = document.getElementById(inputId);
  if (!input) return;
  let current = parseFloat(input.value) || 0;
  current += val;
  input.value = current.toFixed(1);
}

export function onBasculaWeightChange(recId, declaredKg, currentValStr) {
  const currentVal = parseFloat(currentValStr) || 0;
  const digitsEl = document.getElementById(`lcdDigits_${recId}`);
  const compValEl = document.getElementById(`compVal_${recId}`);
  const compDiffMsgEl = document.getElementById(`compDiffMsg_${recId}`);
  const diffAlertBox = document.getElementById(`diffAlertLive_${recId}`);
  const diffAlertText = document.getElementById(`diffAlertText_${recId}`);
  const btnTextEl = document.getElementById(`btnTextBascula_${recId}`);

  const diff = declaredKg - currentVal;

  if (digitsEl) digitsEl.textContent = `${currentVal.toFixed(2)} kg`;
  if (compValEl) compValEl.value = `${diff.toFixed(2)} kg`;

  if (Math.abs(diff) < 0.05) {
    if (compDiffMsgEl) {
      compDiffMsgEl.textContent = 'Sin diferencia entre peso declarado y peso recibido.';
      compDiffMsgEl.style.color = 'var(--jade-selva)';
    }
    if (diffAlertBox) diffAlertBox.style.display = 'none';
    if (btnTextEl) btnTextEl.textContent = 'Confirmar recepción';
  } else {
    if (compDiffMsgEl) {
      compDiffMsgEl.textContent = `Diferencia de ${diff.toFixed(2)} kg. Indica el motivo antes de confirmar.`;
      compDiffMsgEl.style.color = '#8A2E22';
    }
    if (diffAlertBox) diffAlertBox.style.display = 'block';
    if (diffAlertText) {
      diffAlertText.innerHTML = `
        <strong>Diferencia por revisar: ${diff.toFixed(2)} kg</strong> (Declarado: ${declaredKg.toFixed(2)} kg · Recibido: ${currentVal.toFixed(2)} kg).<br>
        La diferencia no se convierte automáticamente en merma ni regresa al saldo propio disponible sin resolver su destino (sistema.md §7).
      `;
    }
    if (btnTextEl) btnTextEl.textContent = 'Confirmar con diferencia por revisar';
  }
}

// Métodos de simulación y workflow cooperativo reactivo

export function toggleSpaceDropdown() {
  const dropdown = document.getElementById('navbarSpaceDropdown');
  const btn = document.getElementById('navbarSpaceBtn');
  if (!dropdown) return;
  const isOpen = dropdown.classList.toggle('is-open');
  btn?.setAttribute('aria-expanded', String(isOpen));
}

const PERMISO_POR_ROL = {
  productor: 'tieneEspacioPropio',
  organizacion: 'tieneOrganizacionVinculada',
  comercial: 'tieneEspacioComercial',
  revision: 'tieneOrganizacionVinculada'
};

/**
 * Cambia de espacio solo si la sesion real tiene permitido ese rol. El menu
 * que invoca esto es estatico en index.html y lista los cuatro espacios
 * siempre -esta comprobacion es la que realmente decide, no la visibilidad
 * del boton.
 */
export function switchWorkspace(role) {
  document.getElementById('navbarSpaceDropdown')?.classList.remove('is-open');

  const bandera = PERMISO_POR_ROL[role];
  const sesion = getStore().sesion || {};
  if (!bandera || !sesion[bandera]) {
    showToast('No tienes acceso a ese espacio con tu cuenta.');
    return;
  }

  setRole(role);
}

CooperaLote.renderBeelinSvg = renderBeelinAvatar;
