/**
 * CooperaLote - Contrato de acciones de la interfaz.
 *
 * Tabla de todo lo que el usuario puede provocar en la aplicacion. Cada entrada
 * recibe los datos declarados en los atributos data-* del elemento que la invoco.
 *
 * Vive separada del mecanismo (src/app/delegation.js) para poder verificarla
 * desde las pruebas sin necesidad de un navegador.
 */

const global = typeof window !== 'undefined' ? window : globalThis;
const CooperaLote = (global.CooperaLote = global.CooperaLote || {});

/**
 * Cierra la capa indicada antes de ejecutar la accion.
 * Valores: modal | quick-action | p01-action | mobile-sheet | space | user.
 */
export function cerrarCapa(capa) {
  switch (capa) {
    case 'modal':
      CooperaLote.closeModal?.();
      break;
    case 'quick-action':
      CooperaLote.toggleQuickActionDrop?.(false);
      break;
    case 'p01-action':
      CooperaLote.toggleP01ActionDrop?.(false);
      break;
    case 'mobile-sheet':
      CooperaLote.toggleMobileSheet?.(false);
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
    if (d.role) CooperaLote.setRole?.(d.role);
    if (d.authTab) CooperaLote.switchAuthTab?.(d.authTab);
    CooperaLote.navigateTo?.(d.target);
  },
  'switch-workspace': (d) => CooperaLote.switchWorkspace?.(d.role),
  'open-guide': (d) => CooperaLote.openApicolaGuideModal?.(d.tab || 'productor'),
  'switch-guide-tab': (d) => CooperaLote.switchGuideTab?.(d.tab),
  'close-modal': () => CooperaLote.closeModal?.(),
  'toggle-sidebar': () => document.getElementById('appSidebar')?.classList.toggle('mobile-open'),
  'hide-beelin': () => {
    const bubble = document.getElementById('beelinSpeechBubble');
    if (bubble) bubble.style.display = 'none';
  },
  'open-create-space': () => CooperaLote.openCreateSpaceModal?.(),
  'open-check-invite': () => CooperaLote.openCheckInviteModal?.(),
  'open-profile': () => CooperaLote.openProfileModal?.(),
  'open-adjust': () => CooperaLote.openAjusteModal?.(),
  'open-team-invite': () => CooperaLote.openInviteMemberModal?.(),
  'open-new-productor': () => CooperaLote.openNewProductorModal?.(),
  'open-new-client': () => CooperaLote.openNewClienteModal?.(),
  'open-vincular-productor': (d) => CooperaLote.openVincularProductorModal?.(d.id),
  'open-productor-ficha': (d) => CooperaLote.openProductorFichaModal?.(d.id),
  'open-ticket': (d) =>
    CooperaLote.openViewTicketModal?.({
      folio: d.folio,
      fecha: d.fecha,
      tipo: d.tipo,
      kg: Number(d.kg) || 0,
      origen: d.origen
    }),
  'toggle-lote-publicacion': (d) => CooperaLote.toggleLotePublicacionQr?.(d.publicar === 'true'),
  'logout': () => CooperaLote.logout?.(),
  'show-toast': (d) => CooperaLote.showToast?.(d.message),
  'reset-simulation': (d) => {
    CooperaLote.resetSimulation?.();
    if (d.target) CooperaLote.navigateTo?.(d.target);
  },
  'start-first-time': () => CooperaLote.startFirstTimeFromA02?.(),
  'activate-space': (d) => CooperaLote.activateAdditionalSpace?.(d.id),
  'select-orientation': (d) => CooperaLote.selectInitialOrientation?.(d.orientacion),
  'toggle-recovery': (d) => CooperaLote.toggleRecoveryPanel?.(d.force === 'true'),
  'apply-flor-filter': (d) => CooperaLote.applyFlorFilter?.(d.tipo),
  'toggle-sidebar-group': (d) => CooperaLote.toggleSidebarGroup?.(d.id),
  'toggle-quick-action': () => CooperaLote.toggleQuickActionDrop?.(),
  'toggle-p01-action': () => CooperaLote.toggleP01ActionDrop?.(),
  'toggle-filter-drop': () => CooperaLote.toggleFilterDrop?.(),
  'toggle-mobile-sheet': (d) => CooperaLote.toggleMobileSheet?.(d.force === 'true'),
  'toggle-user-menu': () => CooperaLote.toggleUserMenu?.(),
  'toggle-space-dropdown': () => CooperaLote.toggleSpaceDropdown?.(),
  'toggle-beelin': () => CooperaLote.toggleBeelinAssistant?.(),
  'open-beelin-help': () => CooperaLote.openBeelinHelp?.(),
  'adjust-stepper': (d) => CooperaLote.adjustStepper?.(d.input, Number(d.delta) || 0),
  'set-stepper': (d) => CooperaLote.setStepperVal?.(d.input, Number(d.val) || 0),
  'sync-offline-record': (d) => CooperaLote.syncOfflineRecord?.(d.id),
  'sync-all-offline': () => CooperaLote.syncAllOfflineQueue?.(),
  'new-pedido': () => CooperaLote.submitNuevoPedidoComercial?.(),
  'confirm-despacho': (d) => CooperaLote.confirmarDespachoComercial?.(d.id),
  'register-payment': (d) => CooperaLote.registrarCobroComercial?.(d.id),
  'save-draft': (d) => CooperaLote.guardarBorradorOffline?.(d.tipo, d.detalle, d.payload),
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
    CooperaLote.guardarBorradorOffline?.(d.tipo, detalle, payload);
  },
  'confirm-recepcion': (d) => {
    const kg = document.getElementById(d.kgField)?.value ?? '';
    const motivo = document.getElementById(d.motivoField)?.value ?? '';
    CooperaLote.aceptarRecepcionBascula?.(d.id, kg, motivo);
  },
  'recalc-pedido-preview': () => CooperaLote.recalcPedidoPreview?.(),
  'bascula-weight-change': (d) =>
    CooperaLote.onBasculaWeightChange?.(d.id, Number(d.declared) || 0, d.value),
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
  'submit-cosecha': (formulario) => CooperaLote.submitNuevaCosecha?.(formulario),
  'submit-entrega': (formulario) => CooperaLote.submitNuevaEntrega?.(formulario),
  'submit-login': (formulario) => CooperaLote.handleLoginSubmit?.(formulario),
  'submit-recovery': (formulario) => CooperaLote.handleRecoverySubmit?.(formulario)
};
