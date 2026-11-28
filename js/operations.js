/**
 * CooperaLote - Operaciones y Transacciones
 * Cosechas, entregas físicas, pesaje y certificación en báscula, sincronización offline.
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};

  const getStore = () => CooperaLote.getStore();
  const saveStore = (s) => CooperaLote.saveStore(s);
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const showToast = (m, e) => CooperaLote.showToast(m, e);
  const openModal = (opts) => CooperaLote.openModal(opts);
  const closeModal = () => CooperaLote.closeModal();
  const navigateTo = (s, v) => CooperaLote.navigateTo(s, v);
  const renderCurrentScreen = () => CooperaLote.renderCurrentScreen();

  function syncOfflineRecord(recordId) {
    const store = getStore();
    const idx = (store.organizacion.offlineQueue || []).findIndex(r => r.id === recordId);
    if (idx !== -1) {
      store.organizacion.offlineQueue.splice(idx, 1);
      saveStore(store);
      showToast(`¡Registro ${recordId} sincronizado con el servidor de la cooperativa!`);
      renderCurrentScreen();
    }
  }

  function syncAllOfflineQueue() {
    const store = getStore();
    const count = store.organizacion.offlineQueue?.length || 0;
    store.organizacion.offlineQueue = [];
    saveStore(store);
    showToast(`¡Sincronización completada! ${count} registros integrados en la base de datos central.`);
    renderCurrentScreen();
  }

  function submitNuevaCosecha(form) {
    const store = getStore();
    const formData = new FormData(form);
    const kg = parseFloat(formData.get('kg')) || 0;
    if (kg <= 0) {
      showToast('Por favor ingresa una cantidad válida mayor a 0 kg');
      return;
    }
    const fecha = formData.get('fecha') || '06 nov 2026';
    const tipo = formData.get('tipo') || 'Miel Multiflora (Tajonal / Dzidzilché)';
    const apiario = formData.get('apiario') || 'Apiario Principal · Lote 4';

    const newId = generateFolio('cosecha');
    const newRecord = {
      id: newId,
      fecha: fecha,
      tipo: tipo,
      apiario: apiario,
      kg: kg,
      disponibleKg: kg,
      humedad: 18.2,
      estado: 'Disponible en apiario'
    };

    store.productor.disponibleKg += kg;
    store.productor.cosechas.unshift(newRecord);
    saveStore(store);

    // Momento ceremonial P4: Ticket troquelado impreso
    openModal({
      title: 'Cosecha sellada con éxito',
      subtitle: 'Comprobante de entrada a almacén de colmenas',
      contentHtml: `
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${newId}</div>
              <div class="ticket-date">${fecha} · ${apiario}</div>
            </div>
            <div class="glyph-seal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M12 22v-9"/>
                <path d="M12 13a5 5 0 0 0 5-5c0-4-5-6-5-6s-5 2-5 6a5 5 0 0 0 5 5z"/>
              </svg>
              <span>Apiario OK</span>
            </div>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Kilos cosechados:</span>
            <span class="value" style="color: var(--miel-viva); font-size: 20px;">+${kg.toFixed(2)} kg</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Floración:</span>
            <span class="value">${escapeHtml(tipo)}</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Nuevo saldo disponible:</span>
            <span class="value" style="color: var(--jade-selva);">${store.productor.disponibleKg.toFixed(2)} kg</span>
          </div>
        </div>
      `,
      primaryBtnText: 'Preparar entrega a cooperativa',
      onPrimary: () => {
        closeModal();
        navigateTo('P03');
      },
      secondaryBtnText: 'Ver en mi resumen'
    });
  }

  function submitNuevaEntrega(form) {
    const store = getStore();
    const formData = new FormData(form);
    const kg = parseFloat(formData.get('kg')) || 0;
    if (kg <= 0) {
      showToast('Por favor ingresa una cantidad mayor a 0 kg');
      return;
    }
    if (kg > store.productor.disponibleKg) {
      showToast(`No tienes suficiente miel disponible (${store.productor.disponibleKg.toFixed(2)} kg disponibles)`);
      return;
    }
    const destino = formData.get('destino') || 'Organización Demo del Mayab';
    const vehiculo = formData.get('vehiculo') || 'Camioneta particular · Placas YR-4821';
    const notas = formData.get('notas') || 'Tambores sellados con precinto de apiario';

    const newId = generateFolio('entrega');

    store.productor.disponibleKg -= kg;
    store.productor.enRevisionKg += kg;

    // Actualizar cosechas del productor para reflejar entrega
    let remainingToDeduct = kg;
    for (const c of store.productor.cosechas) {
      if ((c.disponibleKg || 0) > 0) {
        if (c.disponibleKg <= remainingToDeduct) {
          remainingToDeduct -= c.disponibleKg;
          c.disponibleKg = 0;
          c.estado = 'Entregada a cooperativa';
        } else {
          c.disponibleKg -= remainingToDeduct;
          c.estado = `Disponible (${c.disponibleKg.toFixed(2)} de ${c.kg.toFixed(2)} kg)`;
          remainingToDeduct = 0;
        }
      }
      if (remainingToDeduct <= 0) break;
    }

    const deliveryRecord = {
      id: newId,
      fecha: '06 nov 2026',
      destino: destino,
      kgDeclarados: kg,
      kg: kg,
      humedad: 18.1,
      vehiculo: vehiculo,
      notas: notas,
      estado: 'En revisión de entrega',
      ticket: `TCK-MAYAB-${Math.floor(1000 + Math.random() * 9000)}`
    };

    store.productor.entregas.unshift(deliveryRecord);

    store.organizacion.recepcionesPendientes.unshift({
      id: newId,
      productor: 'Mateo Pech Chan (PROD-001)',
      fecha: '06 nov 2026',
      kgDeclarados: kg,
      kgBascula: kg,
      humedad: 18.1,
      bascula: 'Báscula de Piso Torrey 500kg (#02)',
      vehiculo: vehiculo,
      notas: notas,
      estado: 'Esperando pesaje'
    });

    saveStore(store);

    showToast(`¡Remisión ${newId} generada! Folio remitido a báscula de ${destino}.`);
    navigateTo('P03');
  }

  function aceptarRecepcionBascula(entregaId, kgInput, humedadInput, basculaInput) {
    const store = getStore();
    const index = store.organizacion.recepcionesPendientes.findIndex(r => r.id === entregaId);
    if (index === -1) {
      showToast('No se encontró la entrega en la cola');
      return;
    }
    const pending = store.organizacion.recepcionesPendientes.splice(index, 1)[0];
    const kgFinal = parseFloat(kgInput);
    if (!kgFinal || kgFinal <= 0) {
      showToast('Por favor ingresa un peso válido mayor a 0 kg');
      return;
    }
    const humedad = parseFloat(humedadInput) || pending.humedad || 18.2;
    const bascula = basculaInput || pending.bascula || 'Báscula de Piso Torrey 500kg (#02)';

    store.organizacion.bodegaKg += kgFinal;
    pending.kgBascula = kgFinal;
    pending.humedad = humedad;
    pending.bascula = bascula;

    const declared = pending.kgDeclarados || kgFinal;
    const diff = declared - kgFinal;

    const prodDelivery = store.productor.entregas.find(e => e.id === entregaId);

    if (Math.abs(diff) > 0.01) {
      // Hubo diferencia entre lo declarado y lo pesado
      pending.estado = 'Recibida con diferencia';
      pending.diferenciaKg = diff;
      pending.notasDiferencia = `Diferencia de ${diff.toFixed(2)} kg por aclarar con productor. Declarado: ${declared.toFixed(2)} kg, Pesado: ${kgFinal.toFixed(2)} kg.`;
      store.organizacion.recepcionesHistorial.unshift(pending);

      store.productor.enRevisionKg = Math.max(0, store.productor.enRevisionKg - declared);
      store.productor.recibidaKg += kgFinal;
      store.productor.enAclaracionKg = (store.productor.enAclaracionKg || 0) + diff;

      if (prodDelivery) {
        prodDelivery.estado = 'Recibida con diferencia';
        prodDelivery.kgBascula = kgFinal;
        prodDelivery.diferenciaKg = diff;
        prodDelivery.humedad = humedad;
        prodDelivery.bascula = bascula;
        prodDelivery.notasDiferencia = pending.notasDiferencia;
      }

      saveStore(store);

      // Ticket ceremonial de báscula con conciliación
      openModal({
        title: 'Certificación de báscula emitida',
        subtitle: 'Recepción sellada con conciliación de pesaje',
        contentHtml: `
          <div class="ticket-receipt" style="margin-bottom: 0;">
            <div class="ticket-header">
              <div>
                <div class="ticket-folio">${entregaId}</div>
                <div class="ticket-date">${pending.fecha} · Báscula Torrey 500kg #02</div>
              </div>
              <div class="glyph-seal seal-amber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                  <circle cx="12" cy="12.5" r="2.5"/>
                </svg>
                <span>Aclaración</span>
              </div>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Peso acreditado a bodega:</span>
              <span class="value" style="color: var(--jade-selva); font-size: 18px;">+${kgFinal.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Declarado por productor:</span>
              <span class="value">${declared.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row" style="color: var(--tierra-roja);">
              <span class="label">Kilos en conciliación:</span>
              <span class="value" style="color: var(--tierra-roja); font-weight: 800;">${diff.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Humedad certificada:</span>
              <span class="value">${humedad}% (Cumple exportación)</span>
            </div>
            <div style="margin-top: 10px; padding: 8px 12px; background: var(--tierra-subtle); border-radius: 6px; font-size: 11.5px; color: var(--tierra-roja);">
              Pesador responsable: Don Donaciano · Nota enviada al productor Mateo Pech
            </div>
          </div>
        `,
        primaryBtnText: 'Ver almacén general',
        onPrimary: () => {
          closeModal();
          navigateTo('O01');
        },
        secondaryBtnText: 'Continuar en báscula'
      });
    } else {
      // Peso coincide exactamente
      pending.estado = 'Aceptada en bodega';
      store.organizacion.recepcionesHistorial.unshift(pending);

      store.productor.enRevisionKg = Math.max(0, store.productor.enRevisionKg - declared);
      store.productor.recibidaKg += kgFinal;

      if (prodDelivery) {
        prodDelivery.estado = 'Recibida completa';
        prodDelivery.kgBascula = kgFinal;
        prodDelivery.humedad = humedad;
        prodDelivery.bascula = bascula;
      }

      saveStore(store);

      // Ticket ceremonial de báscula completa
      openModal({
        title: 'Certificación de báscula emitida',
        subtitle: 'Pesaje idéntico acreditado a bodega general',
        contentHtml: `
          <div class="ticket-receipt" style="margin-bottom: 0;">
            <div class="ticket-header">
              <div>
                <div class="ticket-folio">${entregaId}</div>
                <div class="ticket-date">${pending.fecha} · Báscula Torrey 500kg #02</div>
              </div>
              <div class="glyph-seal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <polygon points="12,2 22,7.5 22,17.5 12,23 2,17.5 2,7.5"/>
                  <circle cx="12" cy="12.5" r="2.5"/>
                </svg>
                <span>Certificado</span>
              </div>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Peso acreditado a bodega:</span>
              <span class="value" style="color: var(--jade-selva); font-size: 20px;">+${kgFinal.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Apicultor acreditado:</span>
              <span class="value">${escapeHtml(pending.productor)}</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Humedad de lote:</span>
              <span class="value">${humedad}% (Cumple norma)</span>
            </div>
          </div>
        `,
        primaryBtnText: 'Ver almacén general',
        onPrimary: () => {
          closeModal();
          navigateTo('O01');
        },
        secondaryBtnText: 'Continuar en báscula'
      });
    }

    renderCurrentScreen();
  }


  CooperaLote.syncOfflineRecord = syncOfflineRecord;
  CooperaLote.syncAllOfflineQueue = syncAllOfflineQueue;
  CooperaLote.submitNuevaCosecha = submitNuevaCosecha;
  CooperaLote.submitNuevaEntrega = submitNuevaEntrega;
  CooperaLote.aceptarRecepcionBascula = aceptarRecepcionBascula;
})(typeof window !== 'undefined' ? window : globalThis);
