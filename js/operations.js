/**
 * CooperaLote - Operaciones y Transacciones (Fiel a mockups/sistema.md §6 y §7)
 * - Producción propia (P02): Confirmado vs Borrador provisional (C02).
 * - Preparar entrega (P03): Estados Borrador, Enviada, En revisión, Recibida, Con diferencia.
 * - Recepción de entregas (O03): Confirmación de peso recibido o diferencia por revisar con motivo.
 */
(function (root) {
  'use strict';
  const CooperaLote = root.CooperaLote = root.CooperaLote || {};

  const getStore = () => CooperaLote.getStore();
  const saveStore = (s) => CooperaLote.saveStore(s);
  const generateFolio = (t) => CooperaLote.generateFolio(t);
  const escapeHtml = (str) => CooperaLote.escapeHtml(str);
  const showToast = (m, e) => CooperaLote.showToast(m, e);
  const openModal = (opts) => CooperaLote.openModal(opts);
  const closeModal = () => CooperaLote.closeModal();
  const navigateTo = (s, v) => CooperaLote.navigateTo(s, v);
  const renderCurrentScreen = () => CooperaLote.renderCurrentScreen();

  function guardarBorradorOffline(tipo, detalle, payload) {
    const store = getStore();
    if (!store.organizacion.offlineQueue) store.organizacion.offlineQueue = [];
    const refId = `TMP-${String(store.organizacion.offlineQueue.length + 1).padStart(3, '0')}`;
    store.organizacion.offlineQueue.unshift({
      id: refId,
      tipo: tipo,
      detalle: detalle,
      hora: '05 nov 2026',
      estado: 'Por enviar (Provisional)',
      payload: payload || null
    });
    saveStore(store);
    showToast(`Borrador ${refId} guardado en este dispositivo; todavía no afecta tus saldos.`);
    navigateTo('C02');
  }

  function syncOfflineRecord(recordId) {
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
          kg: kg,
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

  function syncAllOfflineQueue() {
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
          kg: kg,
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

  function submitNuevaCosecha(form) {
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.registrarCosecha === 'function') {
      const formData = new FormData(form);
      const resultado = dominio.registrarCosecha(dominio.repo, {
        kg: formData.get('kg'),
        fecha: formData.get('fecha'),
        tipo: formData.get('tipo'),
        apiario: formData.get('apiario'),
        notas: formData.get('notas')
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
      return;
    }

    const store = getStore();
    const formData = new FormData(form);
    const kg = parseFloat(formData.get('kg')) || 0;
    if (kg <= 0) {
      showToast('Ingresa una cantidad neta válida mayor a 0 kg');
      return;
    }
    const fecha = formData.get('fecha') || '05 nov 2026';
    const tipo = formData.get('tipo') || 'Miel de abeja';
    const procedencia = formData.get('apiario') || store.productor.procedencia || 'Othón P. Blanco';
    const notas = formData.get('notas') || '';

    const newId = generateFolio('produccion');
    const newRecord = {
      id: newId,
      fecha: fecha,
      tipo: tipo,
      apiario: procedencia,
      kg: kg,
      disponibleKg: kg,
      notas: notas,
      estado: 'Disponible propio'
    };

    store.productor.disponibleKg += kg;
    store.productor.cosechas.unshift(newRecord);
    saveStore(store);

    openModal({
      title: 'Producción registrada',
      subtitle: `Folio ${newId} · Espacio: Mi producción · ${store.productor.nombre}`,
      contentHtml: `
        <div class="ticket-receipt" style="margin-bottom: 0;">
          <div class="ticket-header">
            <div>
              <div class="ticket-folio">${newId}</div>
              <div class="ticket-date">${escapeHtml(fecha)} · ${escapeHtml(procedencia)}</div>
            </div>
            <span class="badge badge-success">Confirmado</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Producto:</span>
            <span class="value">${escapeHtml(tipo)}</span>
          </div>
          <div class="ticket-mono-row">
            <span class="label">Cantidad registrada:</span>
            <span class="value" style="color: var(--jade-selva); font-size: 18px;">+${kg.toFixed(2)} kg</span>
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

  function submitNuevaEntrega(form) {
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.prepararEntrega === 'function') {
      const formData = new FormData(form);
      const resultado = dominio.prepararEntrega(dominio.repo, {
        kg: formData.get('kg'),
        destino: formData.get('destino'),
        procedencia: formData.get('procedencia'),
        notas: formData.get('notas'),
        fecha: formData.get('fecha')
      });

      if (!resultado.ok) {
        showToast(resultado.error.mensaje);
        return;
      }

      const registro = resultado.valor.registro;
      showToast(`Entrega ${resultado.valor.folio} enviada a ${registro.destino}. Estado: Enviada (en espera de recepción).`);
      navigateTo('P03');
      return;
    }

    const store = getStore();
    const formData = new FormData(form);
    const kg = parseFloat(formData.get('kg')) || 0;
    if (kg <= 0) {
      showToast('Ingresa una cantidad declarada mayor a 0 kg');
      return;
    }
    if (kg > store.productor.disponibleKg && store.productor.cosechas.length > 0) {
      showToast(`La cantidad supera tu disponible propio (${store.productor.disponibleKg.toFixed(2)} kg)`);
      return;
    }
    const destino = formData.get('destino') || store.organizacion.nombre || 'Cooperativa Apícola del Mayab';
    const procedencia = formData.get('procedencia') || store.productor.procedencia || 'Othón P. Blanco';
    const notas = formData.get('notas') || '';
    const fecha = '05 nov 2026';

    const newId = generateFolio('entrega');

    // Mientras se revisa, queda comprometida para entrega sin permitir venderla otra vez como libre (sistema.md §7)
    store.productor.disponibleKg = Math.max(0, store.productor.disponibleKg - kg);
    store.productor.enRevisionKg += kg;

    let remainingToDeduct = kg;
    for (const c of store.productor.cosechas) {
      if ((c.disponibleKg || 0) > 0) {
        if (c.disponibleKg <= remainingToDeduct) {
          remainingToDeduct -= c.disponibleKg;
          c.disponibleKg = 0;
          c.estado = 'Comprometida en entrega';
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
      fecha: fecha,
      destino: destino,
      procedencia: procedencia,
      kgDeclarados: kg,
      kgBascula: null,
      diferenciaKg: 0.00,
      motivoDiferencia: '',
      notas: notas,
      estado: 'Enviada',
      ticket: `COMP-${newId.split('-')[1] || '0001'}`
    };

    store.productor.entregas.unshift(deliveryRecord);

    store.organizacion.recepcionesPendientes.unshift({
      id: newId,
      productor: store.productor.nombre,
      productorId: store.productor.id || 'PR-001',
      procedencia: procedencia,
      fecha: fecha,
      kgDeclarados: kg,
      kgBascula: kg,
      notas: notas,
      estado: 'Por recibir'
    });

    saveStore(store);

    showToast(`Entrega ${newId} enviada a ${destino}. Estado: Enviada (en espera de recepción).`);
    navigateTo('P03');
  }

  function aceptarRecepcionBascula(entregaId, kgInput, motivoInput) {
    const dominio = CooperaLote.domain;

    if (dominio && typeof dominio.confirmarRecepcion === 'function') {
      const resultado = dominio.confirmarRecepcion(dominio.repo, {
        entregaId: entregaId,
        kgBascula: kgInput,
        motivoDiferencia: motivoInput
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
      return;
    }

    const store = getStore();
    const index = store.organizacion.recepcionesPendientes.findIndex(r => r.id === entregaId);
    if (index === -1) {
      showToast('No se encontró la entrega en la lista Por recibir');
      return;
    }
    const pending = store.organizacion.recepcionesPendientes.splice(index, 1)[0];
    const kgFinal = parseFloat(kgInput);
    if (!kgFinal || kgFinal <= 0) {
      showToast('Ingresa un peso recibido válido mayor a 0 kg');
      return;
    }

    const declared = pending.kgDeclarados || kgFinal;
    const diff = declared - kgFinal;
    const motivo = (motivoInput || '').trim();

    if (Math.abs(diff) > 0.01 && !motivo) {
      // Devolver a pendientes hasta que capture el motivo de la diferencia (sistema.md §6 O03)
      store.organizacion.recepcionesPendientes.splice(index, 0, pending);
      showToast('Cuando hay diferencia de peso, debes indicar el motivo u observación antes de confirmar.');
      return;
    }

    store.organizacion.entradasKg = (store.organizacion.entradasKg || 0) + kgFinal;
    store.organizacion.bodegaKg = (store.organizacion.bodegaKg || 0) + kgFinal;
    pending.kgBascula = kgFinal;

    const prodDelivery = store.productor.entregas.find(e => e.id === entregaId);

    // Actualizar o crear lote LOT-0001 sin duplicar entradas (sistema.md §7)
    if (!store.organizacion.lotesList || store.organizacion.lotesList.length === 0) {
      store.organizacion.lotesList = [{
        id: 'LOT-0001',
        producto: 'Miel de abeja',
        fecha: pending.fecha || '05 nov 2026',
        procedencia: pending.procedencia || 'Othón P. Blanco',
        entradaKg: kgFinal,
        salidaKg: 0.00,
        existenciaKg: kgFinal,
        condicion: 'Disponible',
        publicadoQr: true,
        aportaciones: [{
          productorId: pending.productorId || 'PR-001',
          productorNombre: pending.productor,
          entregaId: entregaId,
          fecha: pending.fecha || '05 nov 2026',
          kg: kgFinal
        }]
      }];
      store.organizacion.lotesFormados = 1;
    } else {
      const lot = store.organizacion.lotesList[0];
      lot.entradaKg = (lot.entradaKg || 0) + kgFinal;
      lot.existenciaKg = (lot.existenciaKg || 0) + kgFinal;
      if (!lot.aportaciones) lot.aportaciones = [];
      lot.aportaciones.unshift({
        productorId: pending.productorId || 'PR-001',
        productorNombre: pending.productor,
        entregaId: entregaId,
        fecha: pending.fecha || '05 nov 2026',
        kg: kgFinal
      });
    }

    if (!store.organizacion.historialEventos) store.organizacion.historialEventos = [];

    if (Math.abs(diff) > 0.01) {
      // Diferencia pendiente de aclarar: no se convierte automáticamente en merma ni en saldo propio disponible (sistema.md §7)
      pending.estado = 'Con diferencia';
      pending.diferenciaKg = diff;
      pending.motivoDiferencia = motivo;
      store.organizacion.recepcionesHistorial.unshift(pending);

      store.productor.enRevisionKg = Math.max(0, store.productor.enRevisionKg - declared);
      store.productor.recibidaKg += kgFinal;
      store.productor.enAclaracionKg = (store.productor.enAclaracionKg || 0) + Math.abs(diff);

      if (prodDelivery) {
        prodDelivery.estado = 'Con diferencia';
        prodDelivery.kgBascula = kgFinal;
        prodDelivery.diferenciaKg = diff;
        prodDelivery.motivoDiferencia = motivo;
      }

      store.organizacion.historialEventos.unshift({
        fecha: '05 nov 2026',
        persona: 'Operación de organización',
        accion: 'Recepción con diferencia',
        objeto: entregaId,
        motivo: motivo,
        cambio: `Declarado: ${declared.toFixed(2)} kg → Recibido: ${kgFinal.toFixed(2)} kg (Diferencia por revisar: ${diff.toFixed(2)} kg)`
      });

      saveStore(store);

      openModal({
        title: 'Recepción registrada con diferencia por revisar',
        subtitle: `Folio ${entregaId} · Organización: ${store.organizacion.nombre}`,
        contentHtml: `
          <div class="ticket-receipt" style="margin-bottom: 0;">
            <div class="ticket-header">
              <div>
                <div class="ticket-folio">${entregaId}</div>
                <div class="ticket-date">${escapeHtml(pending.fecha)} · ${escapeHtml(pending.procedencia || 'Othón P. Blanco')}</div>
              </div>
              <span class="badge badge-warning">Con diferencia</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Peso declarado por productor:</span>
              <span class="value">${declared.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Peso recibido por organización:</span>
              <span class="value" style="color: var(--jade-selva); font-size: 18px;">+${kgFinal.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Diferencia pendiente de aclarar:</span>
              <span class="value" style="color: #8A2E22; font-weight: 800;">${diff.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Motivo registrado:</span>
              <span class="value">${escapeHtml(motivo)}</span>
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
      pending.estado = 'Recibida';
      pending.diferenciaKg = 0.00;
      store.organizacion.recepcionesHistorial.unshift(pending);

      store.productor.enRevisionKg = Math.max(0, store.productor.enRevisionKg - declared);
      store.productor.recibidaKg += kgFinal;

      if (prodDelivery) {
        prodDelivery.estado = 'Recibida';
        prodDelivery.kgBascula = kgFinal;
        prodDelivery.diferenciaKg = 0.00;
      }

      store.organizacion.historialEventos.unshift({
        fecha: '05 nov 2026',
        persona: 'Operación de organización',
        accion: 'Recepción confirmada',
        objeto: entregaId,
        motivo: 'Confirmación de entrega sin diferencia',
        cambio: `Declarado: ${declared.toFixed(2)} kg → Recibido: ${kgFinal.toFixed(2)} kg`
      });

      saveStore(store);

      openModal({
        title: 'Recepción confirmada',
        subtitle: `Folio ${entregaId} · Organización: ${store.organizacion.nombre}`,
        contentHtml: `
          <div class="ticket-receipt" style="margin-bottom: 0;">
            <div class="ticket-header">
              <div>
                <div class="ticket-folio">${entregaId}</div>
                <div class="ticket-date">${escapeHtml(pending.fecha)} · ${escapeHtml(pending.procedencia || 'Othón P. Blanco')}</div>
              </div>
              <span class="badge badge-success">Recibida</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Productor:</span>
              <span class="value">${escapeHtml(pending.productor)}</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Cantidad aceptada en inventario:</span>
              <span class="value" style="color: var(--jade-selva); font-size: 19px;">+${kgFinal.toFixed(2)} kg</span>
            </div>
            <div class="ticket-mono-row">
              <span class="label">Lote vinculado:</span>
              <span class="value">LOT-0001</span>
            </div>
          </div>
        `,
        primaryBtnText: 'Ver lote LOT-0001',
        onPrimary: () => {
          closeModal();
          navigateTo('O04');
        },
        secondaryBtnText: 'Ver resumen de operación'
      });
    }

    renderCurrentScreen();
  }

  CooperaLote.guardarBorradorOffline = guardarBorradorOffline;
  CooperaLote.syncOfflineRecord = syncOfflineRecord;
  CooperaLote.syncAllOfflineQueue = syncAllOfflineQueue;
  CooperaLote.submitNuevaCosecha = submitNuevaCosecha;
  CooperaLote.submitNuevaEntrega = submitNuevaEntrega;
  CooperaLote.aceptarRecepcionBascula = aceptarRecepcionBascula;
})(typeof window !== 'undefined' ? window : globalThis);
