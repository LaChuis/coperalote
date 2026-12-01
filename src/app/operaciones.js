import { CooperaLote } from '../core/global.js';
import { getStore, saveStore, generateFolio } from '../data/estado.js';
import { conFolioReservado } from '../data/folioAtomico.js';
import { escapeHtml } from '../core/html.js';
import { navigateTo, renderCurrentScreen } from '../app/app.js';
import { showToast, openModal, closeModal } from '../ui/interfaz.js';
import { registrarCosecha } from '../domain/operations/produccion.js';
import { prepararEntrega, confirmarRecepcion } from '../domain/operations/entrega.js';

/**
 * CooperaLote - Operaciones y Transacciones (Fiel a mockups/sistema.md §6 y §7)
 * - Producción propia (P02): Confirmado vs Borrador provisional (C02).
 * - Preparar entrega (P03): Estados Borrador, Enviada, En revisión, Recibida, Con diferencia.
 * - Recepción de entregas (O03): Confirmación de peso recibido o diferencia por revisar con motivo.
 */


export function guardarBorradorOffline(tipo, detalle, payload) {
  const store = getStore();
  if (!store.organizacion.offlineQueue) store.organizacion.offlineQueue = [];
  const refId = `TMP-${String(store.organizacion.offlineQueue.length + 1).padStart(3, '0')}`;
  store.organizacion.offlineQueue.unshift({
    id: refId,
    tipo,
    detalle,
    hora: '05 nov 2026',
    estado: 'Por enviar (Provisional)',
    payload: payload || null
  });
  saveStore(store);
  showToast(`Borrador ${refId} guardado en este dispositivo; todavía no afecta tus saldos.`);
  navigateTo('C02');
}

export function syncOfflineRecord(recordId) {
  const store = getStore();
  const idx = (store.organizacion.offlineQueue || []).findIndex(r => r.id === recordId);
  if (idx !== -1) {
    const item = store.organizacion.offlineQueue.splice(idx, 1)[0];
    if (item.payload && item.payload.action === 'produccion') {
      const kg = parseFloat(item.payload.kg) || 0;
      const newId = generateFolio('produccion');
      store.productor.disponibleKg += kg;
      store.productor.cosechas.unshift({
        id: newId,
        fecha: item.payload.fecha || '05 nov 2026',
        tipo: item.payload.tipo || 'Miel de abeja',
        apiario: item.payload.procedencia || 'Othón P. Blanco',
        kg,
        disponibleKg: kg,
        notas: item.payload.notas || '',
        estado: 'Disponible propio'
      });
    }
    saveStore(store);
    showToast(`Registro ${recordId} revisado y confirmado.`);
    renderCurrentScreen();
  }
}

export function syncAllOfflineQueue() {
  const store = getStore();
  const queue = store.organizacion.offlineQueue || [];
  const count = queue.length;
  queue.forEach(item => {
    if (item.payload && item.payload.action === 'produccion') {
      const kg = parseFloat(item.payload.kg) || 0;
      const newId = generateFolio('produccion');
      store.productor.disponibleKg += kg;
      store.productor.cosechas.unshift({
        id: newId,
        fecha: item.payload.fecha || '05 nov 2026',
        tipo: item.payload.tipo || 'Miel de abeja',
        apiario: item.payload.procedencia || 'Othón P. Blanco',
        kg,
        disponibleKg: kg,
        notas: item.payload.notas || '',
        estado: 'Disponible propio'
      });
    }
  });
  store.organizacion.offlineQueue = [];
  saveStore(store);
  showToast(`${count} registro(s) provisional(es) confirmado(s).`);
  renderCurrentScreen();
}

export function submitNuevaCosecha(form) {
  const formData = new FormData(form);
  conFolioReservado('produccion', (folioReservado) => continuarNuevaCosecha(formData, folioReservado));
}

function continuarNuevaCosecha(formData, folioReservado) {
  const resultado = registrarCosecha(CooperaLote.domain.repo, {
    kg: formData.get('kg'),
    fecha: formData.get('fecha'),
    tipo: formData.get('tipo'),
    apiario: formData.get('apiario'),
    notas: formData.get('notas'),
    folioReservado
  });

  if (!resultado.ok) {
    showToast(resultado.error.mensaje);
    return;
  }

  const registro = resultado.valor.registro;
  const store = getStore();

  openModal({
    title: 'Producción registrada',
    subtitle: `Folio ${resultado.valor.folio} · Espacio: Mi producción · ${store.productor.nombre}`,
    contentHtml: `
      <div class="ticket-receipt" style="margin-bottom: 0;">
        <div class="ticket-header">
          <div>
            <div class="ticket-folio">${resultado.valor.folio}</div>
            <div class="ticket-date">${escapeHtml(registro.fecha)} · ${escapeHtml(registro.apiario || 'Procedencia declarada')}</div>
          </div>
          <span class="badge badge-success">Confirmado</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Producto:</span>
          <span class="value">${escapeHtml(registro.tipo)}</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Cantidad registrada:</span>
          <span class="value" style="color: var(--jade-selva); font-size: 18px;">+${registro.kg.toFixed(2)} kg</span>
        </div>
        <div class="ticket-mono-row">
          <span class="label">Disponible propio resultante:</span>
          <span class="value" style="color: var(--jade-selva); font-weight: 800;">${store.productor.disponibleKg.toFixed(2)} kg</span>
        </div>
      </div>
    `,
    primaryBtnText: 'Preparar entrega',
    onPrimary: () => {
      closeModal();
      navigateTo('P03');
    },
    secondaryBtnText: 'Ir a Mi resumen'
  });
}

export function submitNuevaEntrega(form) {
  const formData = new FormData(form);
  conFolioReservado('entrega', (folioReservado) => continuarNuevaEntrega(formData, folioReservado));
}

function continuarNuevaEntrega(formData, folioReservado) {
  const resultado = prepararEntrega(CooperaLote.domain.repo, {
    kg: formData.get('kg'),
    destino: formData.get('destino'),
    procedencia: formData.get('procedencia'),
    notas: formData.get('notas'),
    fecha: formData.get('fecha'),
    folioReservado
  });

  if (!resultado.ok) {
    showToast(resultado.error.mensaje);
    return;
  }

  const registro = resultado.valor.registro;
  showToast(`Entrega ${resultado.valor.folio} enviada a ${registro.destino}. Estado: Enviada (en espera de recepción).`);
  navigateTo('P03');
}

export function aceptarRecepcionBascula(entregaId, kgInput, motivoInput, humedadInput) {
  const resultado = confirmarRecepcion(CooperaLote.domain.repo, {
    entregaId,
    kgBascula: kgInput,
    motivoDiferencia: motivoInput,
    humedad: humedadInput
  });

  if (!resultado.ok) {
    showToast(resultado.error.mensaje);
    return;
  }

  const registro = resultado.valor.registro;
  const store = getStore();
  const conDiferencia = resultado.valor.estado === 'Con diferencia';

  if (conDiferencia) {
    openModal({
      title: 'Recepción registrada con diferencia por revisar',
      subtitle: `Folio ${resultado.valor.entregaId} · Organización: ${store.organizacion.nombre}`,
      contentHtml: `
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${escapeHtml(resultado.valor.entregaId)}</div>
              <div class="ticket-date">${escapeHtml(registro.fecha)} · ${escapeHtml(registro.procedencia || 'Procedencia declarada')}</div>
            </div>
            <span class="badge badge-warning">Con diferencia</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Peso declarado por productor:</span>
            <span class="value">${registro.kgDeclarados.toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Peso recibido por organización:</span>
            <span class="value" style="color: var(--jade-selva); font-size: 18px;">+${resultado.valor.kgBascula.toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Diferencia pendiente de aclarar:</span>
            <span class="value" style="color: #8A2E22; font-weight: 800;">${resultado.valor.diferenciaKg.toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Motivo registrado:</span>
            <span class="value">${escapeHtml(registro.motivoDiferencia || '')}</span>
          </div>
        </div>
      `,
      primaryBtnText: 'Ver resumen de operación',
      onPrimary: () => {
        closeModal();
        navigateTo('O01');
      },
      secondaryBtnText: 'Seguir en recepción'
    });
  } else {
    openModal({
      title: 'Recepción confirmada',
      subtitle: `Folio ${resultado.valor.entregaId} · Organización: ${store.organizacion.nombre}`,
      contentHtml: `
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${escapeHtml(resultado.valor.entregaId)}</div>
              <div class="ticket-date">${escapeHtml(registro.fecha)} · ${escapeHtml(registro.procedencia || 'Procedencia declarada')}</div>
            </div>
            <span class="badge badge-success">Recibida</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Productor:</span>
            <span class="value">${escapeHtml(registro.productor)}</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Cantidad aceptada en inventario:</span>
            <span class="value" style="color: var(--jade-selva); font-size: 19px;">+${resultado.valor.kgBascula.toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Lote vinculado:</span>
            <span class="value">${escapeHtml(resultado.valor.loteId || 'LOT-0001')}</span>
          </div>
        </div>
      `,
      primaryBtnText: 'Ver lote vinculado',
      onPrimary: () => {
        closeModal();
        navigateTo('O04');
      },
      secondaryBtnText: 'Ver resumen de operación'
    });
  }

  renderCurrentScreen();
}
