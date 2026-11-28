/**
 * CooperaLote - Migracion de manejadores en linea a atributos declarativos.
 *
 * Sustituye los atributos onclick/oninput/onsubmit que ejecutan
 * "window.CooperaLote..." por atributos data-action y data-* que atienden
 * src/app/delegation.js.
 *
 * Es una herramienta de una sola vez, pero se conserva: documenta como se hizo la
 * migracion y permite repetirla si aparece codigo nuevo con el patron viejo.
 *
 *   node tools/migrar-delegacion.mjs            (simula)
 *   node tools/migrar-delegacion.mjs --escribir (aplica los cambios)
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(fileURLToPath(new URL('..', import.meta.url)));
const ESCRIBIR = process.argv.includes('--escribir');

/**
 * Reglas en orden. Las compuestas van primero: al ser mas especificas, se
 * aplican antes que las simples y evitan coincidencias parciales.
 */
const REGLAS = [
  // ---- navegaciones compuestas -------------------------------------------------
  [
    /onclick="window\.CooperaLote\.navigateTo\('([^']*)'\); window\.CooperaLote\.toggleQuickActionDrop\(false\);"/g,
    'data-action="navigate-to" data-target="$1" data-close="quick-action"'
  ],
  [
    /onclick="window\.CooperaLote\.navigateTo\('([^']*)'\); window\.CooperaLote\.toggleP01ActionDrop\(false\);"/g,
    'data-action="navigate-to" data-target="$1" data-close="p01-action"'
  ],
  [
    /onclick="window\.CooperaLote\.navigateTo\('([^']*)'\); window\.CooperaLote\.toggleMobileSheet\(false\);"/g,
    'data-action="navigate-to" data-target="$1" data-close="mobile-sheet"'
  ],
  [
    /onclick="window\.CooperaLote\.closeModal\(\); window\.CooperaLote\.setRole\('([^']*)'\); window\.CooperaLote\.navigateTo\('([^']*)'\);"/g,
    'data-action="navigate-to" data-close="modal" data-role="$1" data-target="$2"'
  ],
  [
    /onclick="window\.CooperaLote\.setRole\('([^']*)'\); window\.CooperaLote\.navigateTo\('([^']*)'\);"/g,
    'data-action="navigate-to" data-role="$1" data-target="$2"'
  ],
  [
    /onclick="window\.CooperaLote\.closeModal\(\); window\.CooperaLote\.navigateTo\('([^']*)'\); window\.CooperaLote\.switchAuthTab\('([^']*)'\);"/g,
    'data-action="navigate-to" data-close="modal" data-target="$1" data-auth-tab="$2"'
  ],
  [
    /onclick="window\.CooperaLote\.closeModal\(\); window\.CooperaLote\.navigateTo\('([^']*)'\);"/g,
    'data-action="navigate-to" data-close="modal" data-target="$1"'
  ],
  [
    /onclick="window\.CooperaLote\.closeModal\(\); window\.CooperaLote\.openApicolaGuideModal\(\);"/g,
    'data-action="open-guide" data-close="modal"'
  ],
  [
    /onclick="window\.CooperaLote\.resetSimulation\(\); window\.CooperaLote\.navigateTo\('([^']*)'\); return false;"/g,
    'data-action="reset-simulation" data-target="$1"'
  ],
  [
    /onclick="window\.CooperaLote\.navigateTo\('([^']*)'\); return false;"/g,
    'data-action="navigate-to" data-target="$1"'
  ],

  // ---- formularios --------------------------------------------------------------
  [
    /onsubmit="event\.preventDefault\(\); window\.CooperaLote\.submitNuevaCosecha\(this\);"/g,
    'data-form="submit-cosecha"'
  ],
  [
    /onsubmit="event\.preventDefault\(\); window\.CooperaLote\.submitNuevaEntrega\(this\);"/g,
    'data-form="submit-entrega"'
  ],
  [
    /onsubmit="event\.preventDefault\(\); window\.CooperaLote\.handleLoginSubmit\(this\);"/g,
    'data-form="submit-login"'
  ],
  [
    /onsubmit="event\.preventDefault\(\); window\.CooperaLote\.handleRecoverySubmit\(this\);"/g,
    'data-form="submit-recovery"'
  ],

  // ---- casos con logica propia --------------------------------------------------
  [
    /onclick="window\.CooperaLote\.openViewTicketModal\(\{ folio: '([^']*)', fecha: '([^']*)', tipo: '([^']*)', kg: ([^,]*), origen: '([^']*)' \}\);"/g,
    'data-action="open-ticket" data-folio="$1" data-fecha="$2" data-tipo="$3" data-kg="$4" data-origen="$5"'
  ],
  [
    /onclick="window\.CooperaLote\.aceptarRecepcionBascula\('([^']*)', document\.getElementById\('basculaKg_\1'\)\.value, document\.getElementById\('motivoDiff_\1'\)\.value\);"/g,
    'data-action="confirm-recepcion" data-id="$1" data-kg-field="basculaKg_$1" data-motivo-field="motivoDiff_$1"'
  ],
  [
    /oninput="window\.CooperaLote\.onBasculaWeightChange\('([^']*)', ([^,]*), this\.value\);"/g,
    'data-action="bascula-weight-change" data-id="$1" data-declared="$2"'
  ],
  [
    /onclick="window\.CooperaLote\.guardarBorradorOffline\('([^']*)', \(document\.getElementById\('([^']*)'\)\?\.value \|\| '([^']*)'\) \+ '([^']*)', \{ action: '([^']*)', kg: document\.getElementById\('([^']*)'\)\?\.value, fecha: document\.getElementById\('([^']*)'\)\?\.value, tipo: '([^']*)', procedencia: document\.getElementById\('([^']*)'\)\?\.value \}\);"/g,
    'data-action="save-draft-cosecha" data-tipo="$1" data-kg-field="$2" data-default="$3" data-unidad="$4" data-action-kind="$5" data-payload-kg="$6" data-payload-fecha="$7" data-payload-tipo="$8" data-payload-procedencia="$9"'
  ],
  [
    /onclick="window\.CooperaLote\.guardarBorradorOffline\('([^']*)', '([^']*)'\);"/g,
    'data-action="save-draft" data-tipo="$1" data-detalle="$2"'
  ],
  [
    /onclick="const f = document\.getElementById\('loginPasswordField'\); const isPass = f\.type === 'password'; f\.type = isPass \? 'text' : 'password'; this\.querySelector\('span'\)\.textContent = isPass \? 'Ocultar' : 'Mostrar';"/g,
    'data-action="toggle-password" data-field="loginPasswordField" data-label="loginPasswordToggle"'
  ],
  [
    /onclick="event\.stopPropagation\(\); document\.getElementById\('beelinSpeechBubble'\)\.style\.display='none';"/g,
    'data-action="hide-beelin"'
  ],

  // ---- simples ------------------------------------------------------------------
  [/onclick="window\.CooperaLote\.navigateTo\('([^']*)'\);"/g, 'data-action="navigate-to" data-target="$1"'],
  [/onclick="window\.CooperaLote\.switchGuideTab\('([^']*)'\);"/g, 'data-action="switch-guide-tab" data-tab="$1"'],
  [/onclick="window\.CooperaLote\.openApicolaGuideModal\('([^']*)'\);"/g, 'data-action="open-guide" data-tab="$1"'],
  [/onclick="window\.CooperaLote\.openApicolaGuideModal\(\);"/g, 'data-action="open-guide"'],
  [/onclick="window\.CooperaLote\.showToast\('([^']*)'\);"/g, 'data-action="show-toast" data-message="$1"'],
  [/onclick="window\.CooperaLote\.applyFlorFilter\('([^']*)'\);"/g, 'data-action="apply-flor-filter" data-tipo="$1"'],
  [/onclick="window\.CooperaLote\.switchWorkspace\('([^']*)'\);"/g, 'data-action="switch-workspace" data-role="$1"'],
  [/onclick="window\.CooperaLote\.toggleLotePublicacionQr\(true\);"/g, 'data-action="toggle-lote-publicacion" data-publicar="true"'],
  [/onclick="window\.CooperaLote\.toggleLotePublicacionQr\(false\);"/g, 'data-action="toggle-lote-publicacion" data-publicar="false"'],
  [/onclick="window\.CooperaLote\.adjustStepper\('([^']*)', (-?\d+(?:\.\d+)?)\);"/g, 'data-action="adjust-stepper" data-input="$1" data-delta="$2"'],
  [/onclick="window\.CooperaLote\.setStepperVal\('([^']*)', (\d+(?:\.\d+)?)\);"/g, 'data-action="set-stepper" data-input="$1" data-val="$2"'],
  [/onclick="window\.CooperaLote\.toggleRecoveryPanel\(true\); return false;"/g, 'data-action="toggle-recovery" data-force="true"'],
  [/onclick="window\.CooperaLote\.toggleRecoveryPanel\(false\);"/g, 'data-action="toggle-recovery" data-force="false"'],
  [/onclick="window\.CooperaLote\.selectInitialOrientation\('([^']*)'\);"/g, 'data-action="select-orientation" data-orientacion="$1"'],
  [/onclick="window\.CooperaLote\.openVincularProductorModal\('([^']*)'\);"/g, 'data-action="open-vincular-productor" data-id="$1"'],
  [/onclick="window\.CooperaLote\.openProductorFichaModal\('([^']*)'\);"/g, 'data-action="open-productor-ficha" data-id="$1"'],
  [/onclick="window\.CooperaLote\.syncOfflineRecord\('([^']*)'\);"/g, 'data-action="sync-offline-record" data-id="$1"'],
  [/onclick="window\.CooperaLote\.registrarCobroComercial\('([^']*)'\);"/g, 'data-action="register-payment" data-id="$1"'],
  [/onclick="window\.CooperaLote\.confirmarDespachoComercial\('([^']*)'\);"/g, 'data-action="confirm-despacho" data-id="$1"'],
  [/onclick="window\.CooperaLote\.activateAdditionalSpace\('([^']*)'\);"/g, 'data-action="activate-space" data-id="$1"'],
  [/onclick="window\.CooperaLote\.toggleSidebarGroup\('([^']*)'\);"/g, 'data-action="toggle-sidebar-group" data-id="$1"'],
  [/onclick="window\.CooperaLote\.submitNuevoPedidoComercial\(\);"/g, 'data-action="new-pedido"'],
  [/onclick="window\.CooperaLote\.recalcPedidoPreview\(\);"/g, 'data-action="recalc-pedido-preview"'],
  [/oninput="window\.CooperaLote\.recalcPedidoPreview\(\);"/g, 'data-action="recalc-pedido-preview"'],
  [/onchange="window\.CooperaLote\.recalcPedidoPreview\(\);"/g, 'data-action="recalc-pedido-preview"'],
  [/onclick="window\.CooperaLote\.openNewProductorModal\(\);"/g, 'data-action="open-new-productor"'],
  [/onclick="window\.CooperaLote\.openNewClienteModal\(\);"/g, 'data-action="open-new-client"'],
  [/onclick="window\.CooperaLote\.openInviteMemberModal\(\);"/g, 'data-action="open-team-invite"'],
  [/onclick="window\.CooperaLote\.openCheckInviteModal\(\);"/g, 'data-action="open-check-invite"'],
  [/onclick="window\.CooperaLote\.openCreateSpaceModal\(\);"/g, 'data-action="open-create-space"'],
  [/onclick="window\.CooperaLote\.openProfileModal\(\);"/g, 'data-action="open-profile"'],
  [/onclick="window\.CooperaLote\.openAjusteModal\(\);"/g, 'data-action="open-adjust"'],
  [/onclick="window\.CooperaLote\.switchAuthTab\('([^']*)'\);"/g, 'data-action="switch-auth-tab" data-tab="$1"'],
  [/onclick="window\.CooperaLote\.logout\(\);"/g, 'data-action="logout"'],
  [/onclick="window\.CooperaLote\.resetSimulation\(\);"/g, 'data-action="reset-simulation"'],
  [/onclick="window\.CooperaLote\.startFirstTimeFromA02\(\);"/g, 'data-action="start-first-time"'],
  [/onclick="window\.CooperaLote\.syncAllOfflineQueue\(\);"/g, 'data-action="sync-all-offline"'],
  [/onclick="window\.CooperaLote\.toggleQuickActionDrop\(\);"/g, 'data-action="toggle-quick-action"'],
  [/onclick="window\.CooperaLote\.toggleP01ActionDrop\(\);"/g, 'data-action="toggle-p01-action"'],
  [/onclick="window\.CooperaLote\.toggleFilterDrop\(\);"/g, 'data-action="toggle-filter-drop"'],
  [/onclick="window\.CooperaLote\.toggleMobileSheet\(false\);"/g, 'data-action="toggle-mobile-sheet" data-force="false"'],
  [/onclick="window\.CooperaLote\.toggleUserMenu\(\);"/g, 'data-action="toggle-user-menu"'],
  [/onclick="window\.CooperaLote\.toggleSpaceDropdown\(\);"/g, 'data-action="toggle-space-dropdown"'],
  [/onclick="window\.CooperaLote\.toggleBeelinAssistant\(\);"/g, 'data-action="toggle-beelin"'],
  [/onclick="window\.CooperaLote\.openBeelinHelp\(\);"/g, 'data-action="open-beelin-help"'],
  [/onclick="window\.CooperaLote\.closeModal\(\);"/g, 'data-action="close-modal"']
];

function archivosObjetivo() {
  const encontrados = [];
  const visitar = (carpeta) => {
    for (const entrada of readdirSync(carpeta)) {
      if (entrada === 'node_modules' || entrada === '.git') continue;
      const ruta = join(carpeta, entrada);
      if (statSync(ruta).isDirectory()) {
        visitar(ruta);
      } else if (/\.(js|html)$/.test(entrada)) {
        encontrados.push(ruta);
      }
    }
  };
  visitar(join(RAIZ, 'js'));
  encontrados.push(join(RAIZ, 'index.html'));
  return encontrados;
}

const RESIDUAL =
  /on(click|input|change|submit)="[^"]*window\.CooperaLote[^"]*"/g;

let total = 0;
const pendientes = [];

for (const ruta of archivosObjetivo()) {
  const original = readFileSync(ruta, 'utf8');
  let texto = original;

  for (const [patron, sustitucion] of REGLAS) {
    texto = texto.replace(patron, sustitucion);
  }

  const restantes = texto.match(RESIDUAL) || [];
  if (restantes.length > 0) {
    pendientes.push({ archivo: relative(RAIZ, ruta), restantes });
  }

  if (texto !== original) {
    total += 1;
    if (ESCRIBIR) {
      writeFileSync(ruta, texto, 'utf8');
    }
  }
}

console.log(`${ESCRIBIR ? 'Aplicados' : 'Simulados'} cambios en ${total} archivos.`);

if (pendientes.length > 0) {
  console.log('\nManejadores en linea que requierenrevision manual:');
  for (const pendiente of pendientes) {
    console.log(`  ${pendiente.archivo}: ${pendiente.restantes.length}`);
    for (const resto of pendiente.restantes) console.log(`     ${resto}`);
  }
} else {
  console.log('No quedan manejadores en linea que invoquen window.CooperaLote.');
}
