/* CooperaLote · Interfaz del chat del asistente
   Panel de conversación con BeeLin. Complementa a js/ui.js, que resuelve la
   ayuda paso a paso por pantalla; este archivo resuelve el chat libre.

   El motor de intenciones vive en src/assistant/ como módulo puro y se
   publica en window.CooperaLote.Assistant. Este archivo solo manipula el DOM
   y traduit las respuestas a elementos visibles. */

(function () {
  const READY_EVENT = 'cooperalote:assistant-ready';
  const PANEL_ID = 'assistantPanel';
  const LAUNCHER_ID = 'assistantLauncher';

  let panel = null;
  let log = null;
  let chipsRow = null;
  let input = null;
  let sendButton = null;
  let statusLabel = null;
  let launcher = null;
  let lastFocused = null;

  function api() {
    return window.CooperaLote && window.CooperaLote.Assistant ? window.CooperaLote.Assistant : null;
  }

  function whenReady(callback) {
    if (api()) {
      callback();
      return;
    }
    window.addEventListener(
      READY_EVENT,
      function onReady() {
        window.removeEventListener(READY_EVENT, onReady);
        callback();
      },
      { once: true }
    );
  }

  /**
   * Pantallas que la persona puede abrir en su espacio.
   * La fuente es el registro único de pantallas: el asistente no ofrece una
   * acción que el espacio no habilita.
   */
  function pantallasPermitidas(rol) {
    const coopera = window.CooperaLote || {};
    const registro = coopera.registro;
    if (!registro || typeof registro.todasLasPantallas !== 'function') return null;
    if (typeof registro.esPantallaPermitida !== 'function') return null;

    const permitidas = [];
    for (const pantalla of registro.todasLasPantallas()) {
      if (registro.esPantallaPermitida(rol, pantalla.id)) permitidas.push(pantalla.id);
    }
    return permitidas.length > 0 ? permitidas : null;
  }

  function buildSnapshot() {
    const coopera = window.CooperaLote || {};
    const state = coopera.appState || {};
    let store = null;

    if (typeof coopera.getStore === 'function') {
      store = coopera.getStore();
    }

    const rol = state.currentRole || 'productor';

    if (!store) {
      return {
        rol,
        pantalla: state.currentScreen || 'P01',
        pantallasPermitidas: pantallasPermitidas(rol)
      };
    }

    return {
      rol,
      pantalla: state.currentScreen || 'P01',
      pantallasPermitidas: pantallasPermitidas(rol),
      sesion: store.sesion || {},
      productor: store.productor || {},
      organizacion: store.organizacion || {}
    };
  }

  function currentContext() {
    const engine = api();
    if (!engine) return null;
    return engine.buildContext(buildSnapshot());
  }

  function createElement(tag, className, textContent) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (typeof textContent === 'string') element.textContent = textContent;
    return element;
  }

  function renderPanel() {
    if (panel) return panel;

    panel = createElement('section', 'assistant-panel');
    panel.id = PANEL_ID;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat con BeeLin');
    panel.setAttribute('aria-modal', 'false');

    const header = createElement('header', 'assistant-panel__header');

    const avatar = createElement('div', 'assistant-panel__avatar');
    const coopera = window.CooperaLote || {};
    if (typeof coopera.renderBeelinAvatar === 'function') {
      avatar.innerHTML = coopera.renderBeelinAvatar('waving', 38);
    }

    const heading = createElement('div', 'assistant-panel__heading');
    heading.appendChild(createElement('div', 'assistant-panel__name', 'BeeLin · Asistente'));
    statusLabel = createElement('div', 'assistant-panel__status', 'Responde en este dispositivo');
    heading.appendChild(statusLabel);

    const close = createElement('button', 'assistant-panel__close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Cerrar el chat con BeeLin');
    close.addEventListener('click', closePanel);

    header.appendChild(avatar);
    header.appendChild(heading);
    header.appendChild(close);

    log = createElement('div', 'assistant-panel__log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');
    log.setAttribute('aria-relevant', 'additions');

    chipsRow = createElement('div', 'assistant-panel__chips');

    const composer = createElement('form', 'assistant-panel__composer');

    input = createElement('textarea', 'assistant-panel__input');
    input.id = 'assistantInput';
    input.rows = 1;
    input.placeholder = 'Escribe tu pregunta…';
    input.setAttribute('aria-label', 'Escribe tu pregunta para BeeLin');

    sendButton = createElement('button', 'assistant-panel__send', '➤');
    sendButton.type = 'submit';
    sendButton.setAttribute('aria-label', 'Enviar la pregunta');

    composer.appendChild(input);
    composer.appendChild(sendButton);
    composer.addEventListener('submit', function onSubmit(event) {
      event.preventDefault();
      submitMessage(input.value);
    });

    const note = createElement(
      'p',
      'assistant-panel__note',
      'Orienta y explica. Las operaciones las confirmas tú en la pantalla.'
    );

    panel.appendChild(header);
    panel.appendChild(log);
    panel.appendChild(chipsRow);
    panel.appendChild(composer);
    panel.appendChild(note);

    panel.addEventListener('keydown', function onKeydown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closePanel();
        return;
      }
      if (event.key === 'Tab') {
        trapFocus(event);
      }
    });

    document.body.appendChild(panel);
    return panel;
  }

  function focusables() {
    if (!panel) return [];
    return Array.prototype.slice.call(
      panel.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])')
    );
  }

  function trapFocus(event) {
    const items = focusables();
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function mountLauncher() {
    if (launcher || !document.getElementById(LAUNCHER_ID)) {
      const widget = document.getElementById('beelinWidget');
      if (!widget) return;
      if (document.getElementById(LAUNCHER_ID)) {
        launcher = document.getElementById(LAUNCHER_ID);
        return;
      }
    }

    const widget = document.getElementById('beelinWidget');
    if (!widget) return;

    launcher = createElement('button', 'assistant-launch');
    launcher.id = LAUNCHER_ID;
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Abrir el chat con BeeLin');
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-expanded', 'false');

    const icon = createElement('span', 'assistant-launch__icon');
    icon.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>';

    launcher.appendChild(icon);
    launcher.appendChild(document.createTextNode('Chatear'));
    launcher.addEventListener('click', togglePanel);

    const avatarButton = widget.querySelector('.beelin-avatar-btn');
    if (avatarButton) {
      widget.insertBefore(launcher, avatarButton);
    } else {
      widget.appendChild(launcher);
    }
  }

  function pushMessage(role, payload) {
    if (!log) return;
    const bubble = createElement(
      'div',
      role === 'user' ? 'assistant-msg assistant-msg--user' : 'assistant-msg assistant-msg--bot'
    );

    if (payload && payload.titulo) {
      bubble.appendChild(createElement('strong', 'assistant-msg__title', payload.titulo));
    }
    bubble.appendChild(document.createTextNode(payload ? payload.texto : ''));

    if (payload && payload.pasos && payload.pasos.length > 0) {
      const list = createElement('ol', 'assistant-msg__steps');
      for (const paso of payload.pasos) {
        list.appendChild(createElement('li', null, paso));
      }
      bubble.appendChild(list);
    }

    if (payload && payload.accion && payload.accion.screen) {
      const wrap = createElement('div', 'assistant-msg__action');
      const button = createElement('button', 'assistant-btn', payload.accion.label || 'Abrir');
      button.type = 'button';
      button.addEventListener('click', function onAction() {
        runAction(payload.accion, payload);
      });
      wrap.appendChild(button);
      bubble.appendChild(wrap);
    }

    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  }

  function renderChips(chips) {
    if (!chipsRow) return;
    chipsRow.textContent = '';
    if (!chips || chips.length === 0) return;

    for (const chip of chips) {
      const label = typeof chip === 'string' ? chip : chip.label;
      const text = typeof chip === 'string' ? chip : chip.texto;
      const button = createElement('button', 'assistant-chip', label);
      button.type = 'button';
      button.addEventListener('click', function onChip() {
        submitMessage(text);
      });
      chipsRow.appendChild(button);
    }
  }

  function runAction(accion, payload) {
    if (!accion) return;

    if (accion.tipo === 'navigate' && accion.screen) {
      const coopera = window.CooperaLote || {};
      if (typeof coopera.navigateTo === 'function') {
        coopera.navigateTo(accion.screen);
        closePanel();
      }
      return;
    }

    if (accion.tipo === 'escalar') {
      escalate(payload);
    }
  }

  function escalate(payload) {
    const coopera = window.CooperaLote || {};
    const detalle = payload && payload.texto ? payload.texto : 'Consulta del asistente';
    let registrado = false;

    if (typeof coopera.guardarBorradorOffline === 'function') {
      coopera.guardarBorradorOffline('Consulta para el responsable', detalle, {
        origen: 'asistente',
        pantalla: buildSnapshot().pantalla
      });
      registrado = true;
    }

    if (registrado) {
      pushMessage('bot', {
        titulo: 'Consulta registrada',
        texto:
          'Dejé tu duda en la cola de pendientes para que la revise la persona responsable del espacio.'
      });
      renderChips([]);
    } else {
      pushMessage('bot', {
        titulo: 'No pude registrar la consulta',
        texto: 'Vuelve a intentarlo en unos momentos.'
      });
    }
  }

  function submitMessage(text) {
    const content = String(text || '').trim();
    if (!content) return;

    pushMessage('user', { texto: content });
    if (input) {
      input.value = '';
      input.focus();
    }

    const engine = api();
    if (!engine) {
      pushMessage('bot', {
        titulo: 'Un momento',
        texto: 'El asistente todavía está cargando. Escribe de nuevo en un segundo.'
      });
      return;
    }

    const context = currentContext();
    const response = engine.resolve(content, context);

    window.setTimeout(function onReply() {
      pushMessage('bot', response);
      renderChips(response.chips);
    }, 120);
  }

  function openPanel() {
    renderPanel();
    mountLauncher();

    if (document.activeElement && document.activeElement !== document.body) {
      lastFocused = document.activeElement;
    }
    if (launcher) launcher.setAttribute('aria-expanded', 'true');
    panel.classList.add('is-open');

    if (log && log.childElementCount === 0) {
      whenReady(function onReady() {
        const context = currentContext();
        if (!context) return;
        const engine = api();
        pushMessage('bot', engine.opening(context));
        renderChips(engine.opening(context).chips);
      });
    }

    if (input) {
      window.setTimeout(function focusInput() {
        input.focus();
      }, 60);
    }
  }

  function closePanel() {
    if (!panel) return;
    panel.classList.remove('is-open');
    if (launcher) launcher.setAttribute('aria-expanded', 'false');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    } else if (launcher) {
      launcher.focus();
    }
  }

  function togglePanel() {
    if (!panel) {
      openPanel();
      return;
    }
    if (panel.classList.contains('is-open')) {
      closePanel();
    } else {
      openPanel();
    }
  }

  function init() {
    mountLauncher();
    document.addEventListener('keydown', function onGlobalKeydown(event) {
      if (event.key === 'Escape' && panel && panel.classList.contains('is-open')) {
        closePanel();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.CooperaLote = window.CooperaLote || {};
  window.CooperaLote.openAssistant = openPanel;
  window.CooperaLote.closeAssistant = closePanel;
  window.CooperaLote.toggleAssistant = togglePanel;
  window.CooperaLote.askAssistant = function askAssistant(text) {
    openPanel();
    submitMessage(text);
  };
})();
