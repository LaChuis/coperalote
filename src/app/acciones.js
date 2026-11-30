/**
 * CooperaLote - Contrato de acciones de la interfaz.
 *
 * Tabla de todo lo que el usuario puede provocar en la aplicacion. Cada entrada
 * recibe los datos declarados en los atributos data-* del elemento que la invoco.
 *
 * Vive separada del mecanismo (src/app/delegation.js) para poder verificarla
 * desde las pruebas sin necesidad de un navegador.
 */

import { CooperaLote } from '../core/global.js';
import { beelyTour } from '../ui/tour.js';
import { navigateTo, setRole } from './app.js';
import {
  showToast,
  closeModal,
  openCreateSpaceModal,
  openCheckInviteModal,
  openGenerateInviteModal,
  eliminarInvitacionAccion,
  openProfileModal,
  openAjusteModal,
  openInviteMemberModal,
  openNewProductorModal,
  openNewClienteModal,
  openVincularProductorModal,
  openProductorFichaModal,
  openViewTicketModal,
  openApicolaGuideModal,
  switchGuideTab,
  openBeelinHelp,
  toggleBeelinAssistant,
  toggleMobileSheet,
  toggleUserMenu,
  toggleSpaceDropdown,
  logout,
  adjustStepper,
  setStepperVal,
  onBasculaWeightChange
} from '../ui/interfaz.js';
import {
  guardarBorradorOffline,
  syncOfflineRecord,
  syncAllOfflineQueue,
  submitNuevaCosecha,
  submitNuevaEntrega,
  aceptarRecepcionBascula
} from './operaciones.js';
import {
  recalcPedidoPreview,
  submitNuevoPedidoComercial,
  confirmarDespachoComercial,
  registrarCobroComercial
} from '../screens/comercial.js';
import {
  toggleLotePublicacionQr,
  exportarReporteCsv,
  exportarReportePdf
} from '../screens/trazabilidad.js';
import {
  toggleRecoveryPanel,
  switchAuthTab,
  handleLoginSubmit,
  handleRecoverySubmit,
  selectInitialOrientation,
  startFirstTimeFromA02
} from '../screens/acceso.js';

/**
 * Cierra la capa indicada antes de ejecutar la accion.
 * Valores: modal | quick-action | p01-action | mobile-sheet | space | user.
 */
export function cerrarCapa(capa) {
  switch (capa) {
    case 'modal':
      closeModal();
      break;
    case 'quick-action':
      CooperaLote.toggleQuickActionDrop?.(false);
      break;
    case 'p01-action':
      CooperaLote.toggleP01ActionDrop?.(false);
      break;
    case 'mobile-sheet':
      toggleMobileSheet(false);
      break;
    case 'space':
      document.getElementById('navbarSpaceDropdown')?.classList.remove('is-open');
      break;
    case 'user':
      document.getElementById('navbarUserDropdown')?.classList.remove('is-open');
      break;
    default:
      break;
  }
}

export const ACCIONES = {
  'navigate-to': (d) => {
    if (d.role) setRole(d.role);
    if (d.authTab) switchAuthTab(d.authTab);
    navigateTo(d.target);
  },
  'navigate-back': () => CooperaLote.volverAtras?.(),
  'switch-workspace': (d) => CooperaLote.switchWorkspace?.(d.role),
  'open-guide': (d) => openApicolaGuideModal(d.tab || 'productor'),
  'switch-guide-tab': (d) => switchGuideTab(d.tab),
  'close-modal': () => closeModal(),
  'toggle-sidebar': () => document.getElementById('appSidebar')?.classList.toggle('mobile-open'),
  'hide-beelin': () => {
    const bubble = document.getElementById('beelinSpeechBubble');
    if (bubble) bubble.style.display = 'none';
  },
  'open-create-space': (d) => openCreateSpaceModal(d?.tab || 'productor'),
  'open-check-invite': () => openCheckInviteModal(),
  'open-generate-invite': () => openGenerateInviteModal(),
  'eliminar-invitacion': (d) => eliminarInvitacionAccion(d.codigo),
  'open-profile': () => openProfileModal(),
  'open-adjust': () => openAjusteModal(),
  'open-team-invite': () => openInviteMemberModal(),
  'open-new-productor': () => openNewProductorModal(),
  'open-new-client': () => openNewClienteModal(),
  'open-vincular-productor': (d) => openVincularProductorModal(d.id),
  'open-productor-ficha': (d) => openProductorFichaModal(d.id),
  'open-ticket': (d) =>
    openViewTicketModal({
      folio: d.folio,
      fecha: d.fecha,
      tipo: d.tipo,
      kg: Number(d.kg) || 0,
      origen: d.origen
    }),
  'toggle-lote-publicacion': (d) => toggleLotePublicacionQr(d.publicar === 'true'),
  'export-csv': () => exportarReporteCsv(),
  'export-pdf': () => exportarReportePdf(),
  'logout': () => logout(),
  'show-toast': (d) => showToast(d.message),
  'reset-simulation': (d) => {
    CooperaLote.resetSimulation?.();
    if (d.target) navigateTo(d.target);
  },
  'start-first-time': () => startFirstTimeFromA02(),
  'activate-space': (d) => CooperaLote.activateAdditionalSpace?.(d.id),
  'select-orientation': (d) => selectInitialOrientation(d.orientacion),
  'toggle-recovery': (d) => toggleRecoveryPanel(d.force === 'true'),
  'apply-flor-filter': (d) => CooperaLote.applyFlorFilter?.(d.tipo),
  'toggle-sidebar-group': (d) => CooperaLote.toggleSidebarGroup?.(d.id),
  'toggle-quick-action': () => CooperaLote.toggleQuickActionDrop?.(),
  'toggle-p01-action': () => CooperaLote.toggleP01ActionDrop?.(),
  'toggle-filter-drop': () => CooperaLote.toggleFilterDrop?.(),
  'toggle-mobile-sheet': (d) => toggleMobileSheet(d.force === 'true'),
  'toggle-user-menu': () => toggleUserMenu(),
  'toggle-space-dropdown': () => toggleSpaceDropdown(),
  'toggle-beelin': () => toggleBeelinAssistant(),
  'start-tour': () => {
    const screen = CooperaLote.appState?.currentScreen;
    if (['P01', 'O01', 'V01'].includes(screen)) {
      beelyTour.iniciar(screen, true);
    } else {
      beelyTour.iniciar('P01', true);
    }
  },
  'open-beelin-help': () => openBeelinHelp(),
  'adjust-stepper': (d) => adjustStepper(d.input, Number(d.delta) || 0),
  'set-stepper': (d) => setStepperVal(d.input, Number(d.val) || 0),
  'sync-offline-record': (d) => syncOfflineRecord(d.id),
  'sync-all-offline': () => syncAllOfflineQueue(),
  'new-pedido': () => submitNuevoPedidoComercial(),
  'confirm-despacho': (d) => confirmarDespachoComercial(d.id),
  'register-payment': (d) => registrarCobroComercial(d.id),
  'save-draft': (d) => guardarBorradorOffline(d.tipo, d.detalle, d.payload),
  'save-draft-cosecha': (d) => {
    const kg = document.getElementById(d.kgField)?.value || d.default;
    const detalle = `${kg} ${d.unidad}`;
    const payload = {
      action: d.actionKind,
      kg: document.getElementById(d.payloadKg)?.value,
      fecha: document.getElementById(d.payloadFecha)?.value,
      tipo: d.payloadTipo,
      procedencia: document.getElementById(d.payloadProcedencia)?.value
    };
    guardarBorradorOffline(d.tipo, detalle, payload);
  },
  'confirm-recepcion': (d) => {
    const kg = document.getElementById(d.kgField)?.value ?? '';
    const motivo = document.getElementById(d.motivoField)?.value ?? '';
    const humedad = document.getElementById(d.humedadField)?.value ?? '';
    aceptarRecepcionBascula(d.id, kg, motivo, humedad);
  },
  'recalc-pedido-preview': () => recalcPedidoPreview(),
  'bascula-weight-change': (d) => onBasculaWeightChange(d.id, Number(d.declared) || 0, d.value),
  'toggle-password': (d) => {
    const campo = document.getElementById(d.field);
    if (!campo) return;
    const visible = campo.type === 'password';
    campo.type = visible ? 'text' : 'password';
    const etiqueta = d.label ? document.getElementById(d.label) : null;
    if (etiqueta) etiqueta.textContent = visible ? 'Ocultar' : 'Mostrar';
  }
};

/**
 * Formularios: el evento submit se atiende por delegacion y se entrega el
 * formulario completo al manejador.
 */
export const FORMULARIOS = {
  'submit-cosecha': (formulario) => submitNuevaCosecha(formulario),
  'submit-entrega': (formulario) => submitNuevaEntrega(formulario),
  'submit-login': (formulario) => handleLoginSubmit(formulario),
  'submit-recovery': (formulario) => handleRecoverySubmit(formulario)
};
