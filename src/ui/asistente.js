/**
 * CooperaLote - Interfaz del asistente conversacional.
 *
 * Dos piezas que comparten la misma voz:
 *
 *  1. El chat: un panel donde la persona escribe en sus propias palabras y
 *     Beely responde con datos reales de su espacio.
 *  2. El recorrido de bienvenida: una escena a pantalla completa que se
 *     reproduce solo la primera vez, con la misma Beely explicando de qué
 *     trata el sistema.
 *
 * El motor de intenciones vive en `src/assistant/` como núcleo puro. Aquí solo
 * se traduce lo que devuelve a algo visible: burbujas, poses y texto que
 * aparece progresivamente.
 */

import { CooperaLote } from '../core/global.js';
import { getStore } from '../data/estado.js';
import { guardarBorradorOffline } from '../app/operaciones.js';
import { renderBeelinAvatar } from './interfaz.js';
import * as registro from '../app/registry.js';
import {
  BIENVENIDA,
  buildContext,
  encuadreDe,
  opening,
  poseDe,
  resolve,
  sanitize
} from '../assistant/index.js';
import { bienvenidaVista, marcarBienvenidaVista } from './recuerdo.js';
import { preguntarGemini } from '../assistant/gemini.js';

const PANEL_ID = 'assistantPanel';
const LAUNCHER_ID = 'assistantLauncher';
const BIENVENIDA_ID = 'assistantBienvenida';

let panel = null;
let registroLog = null;
let filaChips = null;
let campoTexto = null;
let cabeceraAvatar = null;
let botonEnviar = null;
let etiquetaEstado = null;
let lanzador = null;
let ultimoFoco = null;
let temporizadorEscritura = null;

let escenaBienvenida = null;

/* ------------------------------------------------------------------ utilidades */

function reduceMovimiento() {
  return Boolean(
    typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function crear(tag, clase, texto) {
  const elemento = document.createElement(tag);
  if (clase) elemento.className = clase;
  if (typeof texto === 'string') elemento.textContent = texto;
  return elemento;
}

/** Aplica una pose garantizando una única imagen visible y sin capas residuales. */
function aplicarPose(contenedor, pose, tamano) {
  if (!contenedor) return;

  const encuadre = encuadreDe(pose);
  const alto = tamano;

  // Limpiar cualquier capa previa inmediatamente para evitar que dos poses se monten una sobre otra
  const anteriores = contenedor.querySelectorAll('.asistente-avatar-capa');
  anteriores.forEach(elem => elem.remove());

  const capa = document.createElement('div');
  capa.className = `asistente-avatar-capa beelin-pose-${pose} es-${encuadre} is-visible`;
  capa.innerHTML = renderBeelinAvatar(pose, alto);
  contenedor.appendChild(capa);
}

/** Escribe el texto de a poco. Con movimiento reducido aparece completo. */
function escribirTexto(elemento, texto, alTerminar) {
  if (temporizadorEscritura) {
    window.clearInterval(temporizadorEscritura);
    temporizadorEscritura = null;
  }
  if (!elemento) {
    if (alTerminar) alTerminar();
    return;
  }
  if (reduceMovimiento() || !texto) {
    elemento.textContent = texto || '';
    if (alTerminar) alTerminar();
    return;
  }

  elemento.textContent = '';
  let escrito = 0;
  const salto = Math.max(1, Math.ceil(texto.length / 80));
  temporizadorEscritura = window.setInterval(() => {
    escrito = Math.min(texto.length, escrito + salto);
    elemento.textContent = texto.slice(0, escrito);
    if (escrito >= texto.length) {
      window.clearInterval(temporizadorEscritura);
      temporizadorEscritura = null;
      if (alTerminar) alTerminar();
    }
  }, 20);
}

/* --------------------------------------------------------------------- contexto */

function pantallasPermitidas(rol) {
  const permitidas = [];
  for (const pantalla of registro.todasLasPantallas()) {
    if (registro.esPantallaPermitida(rol, pantalla.id)) permitidas.push(pantalla.id);
  }
  return permitidas.length > 0 ? permitidas : null;
}

function fotografia() {
  const estado = CooperaLote.appState || {};
  const rol = estado.currentRole || 'productor';
  let store = null;
  try {
    store = getStore();
  } catch {
    store = null;
  }

  return {
    rol,
    pantalla: estado.currentScreen || 'P01',
    pantallasPermitidas: pantallasPermitidas(rol),
    sesion: (store && store.sesion) || {},
    productor: (store && store.productor) || {},
    organizacion: (store && store.organizacion) || {}
  };
}

function contextoActual() {
  return buildContext(fotografia());
}

/* ------------------------------------------------------------------ panel chat */

function montarPanel() {
  if (panel) return panel;

  panel = crear('section', 'assistant-panel');
  panel.id = PANEL_ID;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Chat con Beely');
  panel.setAttribute('aria-modal', 'false');

  const cabecera = crear('header', 'assistant-panel__header');

  cabeceraAvatar = crear('div', 'assistant-panel__avatar');
  cabeceraAvatar.setAttribute('aria-hidden', 'true');

  const encabezado = crear('div', 'assistant-panel__heading');
  encabezado.appendChild(crear('div', 'assistant-panel__name', 'Beely · Asistente'));
  etiquetaEstado = crear('div', 'assistant-panel__status', 'Responde en este dispositivo');
  encabezado.appendChild(etiquetaEstado);

  const rever = crear('button', 'assistant-panel__rever', '↺');
  rever.type = 'button';
  rever.setAttribute('aria-label', 'Ver la bienvenida de nuevo');
  rever.title = 'Ver la bienvenida de nuevo';
  rever.addEventListener('click', () => {
    abrirBienvenida(true);
  });

  const cerrar = crear('button', 'assistant-panel__close', '×');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar el chat con Beely');
  cerrar.addEventListener('click', cerrarPanel);

  cabecera.appendChild(cabeceraAvatar);
  cabecera.appendChild(encabezado);
  cabecera.appendChild(rever);
  cabecera.appendChild(cerrar);

  registroLog = crear('div', 'assistant-panel__log');
  registroLog.setAttribute('role', 'log');
  registroLog.setAttribute('aria-live', 'polite');
  registroLog.setAttribute('aria-relevant', 'additions');

  filaChips = crear('div', 'assistant-panel__chips');

  const formulario = crear('form', 'assistant-panel__composer');

  campoTexto = crear('textarea', 'assistant-panel__input');
  campoTexto.id = 'assistantInput';
  campoTexto.rows = 1;
  campoTexto.placeholder = 'Escribe tu pregunta…';
  campoTexto.setAttribute('aria-label', 'Escribe tu pregunta para Beely');
  campoTexto.addEventListener('focus', () => {
    if (cabeceraAvatar) aplicarPose(cabeceraAvatar, 'asking', 38);
  });

  botonEnviar = crear('button', 'assistant-panel__send', '➤');
  botonEnviar.type = 'submit';
  botonEnviar.setAttribute('aria-label', 'Enviar la pregunta');

  formulario.appendChild(campoTexto);
  formulario.appendChild(botonEnviar);
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    enviarMensaje(campoTexto.value);
  });

  const nota = crear(
    'p',
    'assistant-panel__note',
    'Orienta y explica. Las operaciones las confirmas tú en la pantalla.'
  );

  panel.appendChild(cabecera);
  panel.appendChild(registroLog);
  panel.appendChild(filaChips);
  panel.appendChild(formulario);
  panel.appendChild(nota);

  panel.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.stopPropagation();
      cerrarPanel();
      return;
    }
    if (evento.key === 'Tab') atraparFoco(evento);
  });

  document.body.appendChild(panel);
  return panel;
}

function elementosEnfocables() {
  if (!panel) return [];
  return Array.prototype.slice.call(
    panel.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])')
  );
}

function atraparFoco(evento) {
  const elementos = elementosEnfocables();
  if (elementos.length === 0) return;
  const primero = elementos[0];
  const ultimo = elementos[elementos.length - 1];

  if (evento.shiftKey && document.activeElement === primero) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    primero.focus();
  }
}

function mensaje(rol, carga) {
  if (!registroLog) return null;
  const burbuja = crear(
    'div',
    rol === 'user' ? 'assistant-msg assistant-msg--user' : 'assistant-msg assistant-msg--bot'
  );

  if (carga.pose) burbuja.dataset.pose = carga.pose;

  if (carga.titulo) {
    burbuja.appendChild(crear('strong', 'assistant-msg__title', carga.titulo));
  }

  const cuerpo = crear('span', 'assistant-msg__texto');
  burbuja.appendChild(cuerpo);

  // La burbuja del bot se llena aparte, con efecto de escritura
  // (escribirTexto). La del usuario es su propio mensaje: se muestra de una
  // vez, nadie mas la llena despues.
  if (rol === 'user' && carga.texto) {
    cuerpo.textContent = carga.texto;
  }

  if (Array.isArray(carga.pasos) && carga.pasos.length > 0) {
    const lista = crear('ol', 'assistant-msg__steps');
    for (const paso of carga.pasos) lista.appendChild(crear('li', null, paso));
    burbuja.appendChild(lista);
  }

  if (carga.accion) {
    if (carga.accion.kind === 'escalate') {
      const cont = crear('div', 'assistant-msg__action');
      const boton = crear('button', 'assistant-btn', carga.accion.label || 'Enviar consulta');
      boton.type = 'button';
      boton.addEventListener('click', () => escalar({ texto: carga.texto }));
      cont.appendChild(boton);
      burbuja.appendChild(cont);
    } else if (carga.accion.screen) {
      const cont = crear('div', 'assistant-msg__action');
      const boton = crear('button', 'assistant-btn', carga.accion.label || 'Abrir');
      boton.type = 'button';
      boton.dataset.action = 'navigate-to';
      boton.dataset.target = carga.accion.screen;
      boton.addEventListener('click', () => cerrarPanel());
      cont.appendChild(boton);
      burbuja.appendChild(cont);
    }
  }

  registroLog.appendChild(burbuja);
  registroLog.scrollTop = registroLog.scrollHeight;
  return { burbuja, cuerpo };
}

function pintarChips(chips) {
  if (!filaChips) return;
  filaChips.textContent = '';
  if (!Array.isArray(chips)) return;

  for (const chip of chips) {
    const etiqueta = typeof chip === 'string' ? chip : chip.label;
    const consulta = typeof chip === 'string' ? chip : chip.texto;
    const boton = crear('button', 'assistant-chip', etiqueta);
    boton.type = 'button';
    boton.addEventListener('click', () => enviarMensaje(consulta));
    filaChips.appendChild(boton);
  }
}

function escalar(carga) {
  const detalle = carga && carga.texto ? carga.texto : 'Consulta del asistente';
  const fotografiaActual = fotografia();

  guardarBorradorOffline('Consulta para el responsable', detalle, {
    origen: 'asistente',
    pantalla: fotografiaActual.pantalla
  });

  mensaje('bot', {
    titulo: 'Consulta registrada',
    texto:
      'Dejé tu duda en la cola de pendientes para que la revise la persona responsable del espacio.',
    pose: 'thumbsup'
  });
  pintarChips([]);
}

/**
 * El motor determinista responde primero (gratis, sin red, ADR-16). Solo
 * cuando no reconoce nada (`sin_match`) se intenta el respaldo con Gemini; si
 * ese respaldo tambien falla (sin sesion, sin red, funcion no desplegada), se
 * usa el texto determinista original en vez de dejar el chat sin respuesta.
 */
async function enviarMensaje(texto) {
  const contenido = String(texto || '').trim();
  if (!contenido) return;

  mensaje('user', { texto: contenido });
  if (campoTexto) {
    campoTexto.value = '';
    campoTexto.focus();
  }

  const contexto = contextoActual();
  const respuesta = resolve(contenido, contexto);

  if (respuesta.intent === 'sin_match') {
    const rol = contexto?.espacio || '';
    const resumen = `Pantalla activa: ${contexto?.pantalla || 'desconocida'}.`;
    const respaldo = await preguntarGemini(contenido, { rol, contexto: resumen });
    if (respaldo.ok) {
      // Gemini puede alucinar o ignorar su instruccion de sistema: el texto
      // generado pasa por la misma lista negra que el motor determinista
      // antes de mostrarse (nunca certificacion, nunca pagos prometidos).
      const { text: textoSeguro } = sanitize(respaldo.texto);
      respuesta.texto = textoSeguro;
      respuesta.titulo = 'Respuesta generada con IA';
    }
  }

  const pose = poseDe(respuesta);

  if (cabeceraAvatar) aplicarPose(cabeceraAvatar, 'asking', 38);

  window.setTimeout(() => {
    const pintado = mensaje('bot', {
      titulo: respuesta.titulo,
      texto: respuesta.texto,
      pasos: respuesta.pasos,
      accion: respuesta.accion,
      pose
    });

    if (cabeceraAvatar) aplicarPose(cabeceraAvatar, pose, 38);

    if (pintado) {
      escribirTexto(pintado.cuerpo, respuesta.texto, () => {
        pintarChips(respuesta.chips);
      });
    } else {
      pintarChips(respuesta.chips);
    }

    if (etiquetaEstado) {
      etiquetaEstado.textContent =
        respuesta.tono === 'alerta' ? 'Revisa lo que te dice' : 'Responde en este dispositivo';
    }
  }, 140);
}

function abrirPanel() {
  montarPanel();
  montarLanzador();

  if (document.activeElement && document.activeElement !== document.body) {
    ultimoFoco = document.activeElement;
  }
  if (lanzador) lanzador.setAttribute('aria-expanded', 'true');
  panel.classList.add('is-open');

  if (registroLog && registroLog.childElementCount === 0) {
    const contexto = contextoActual();
    const mensajeApertura = opening(contexto);
    const pintado = mensaje('bot', {
      titulo: mensajeApertura.titulo,
      texto: mensajeApertura.texto,
      pose: poseDe(mensajeApertura)
    });
    if (cabeceraAvatar) aplicarPose(cabeceraAvatar, poseDe(mensajeApertura), 38);
    if (pintado) {
      escribirTexto(pintado.cuerpo, mensajeApertura.texto, () => {
        pintarChips(mensajeApertura.chips);
      });
    } else {
      pintarChips(mensajeApertura.chips);
    }
  }

  if (campoTexto) {
    window.setTimeout(() => campoTexto.focus(), 60);
  }
}

function cerrarPanel() {
  if (!panel) return;
  panel.classList.remove('is-open');
  if (lanzador) lanzador.setAttribute('aria-expanded', 'false');
  if (ultimoFoco && typeof ultimoFoco.focus === 'function') {
    ultimoFoco.focus();
  } else if (lanzador) {
    lanzador.focus();
  }
}

function alternarPanel() {
  if (!panel) {
    abrirPanel();
    return;
  }
  if (panel.classList.contains('is-open')) cerrarPanel();
  else abrirPanel();
}

/* ------------------------------------------------------------------ lanzador */

function montarLanzador() {
  if (lanzador) return lanzador;

  const widget = document.getElementById('beelinWidget');
  if (!widget) return null;

  lanzador = crear('button', 'assistant-launch');
  lanzador.id = LAUNCHER_ID;
  lanzador.type = 'button';
  lanzador.setAttribute('aria-label', 'Abrir el chat con Beely');
  lanzador.setAttribute('aria-haspopup', 'dialog');
  lanzador.setAttribute('aria-expanded', 'false');

  const icono = crear('span', 'assistant-launch__icon');
  icono.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>';

  lanzador.appendChild(icono);
  lanzador.appendChild(document.createTextNode('Chatear'));
  lanzador.addEventListener('click', alternarPanel);

  const botonAvatar = widget.querySelector('.beelin-avatar-btn');
  if (botonAvatar) widget.insertBefore(lanzador, botonAvatar);
  else widget.appendChild(lanzador);

  return lanzador;
}

/* ------------------------------------------------------- recorrido de bienvenida */

function pintarProgreso(indice, total) {
  const contenedor = document.getElementById('bienvenidaProgreso');
  if (!contenedor) return;
  contenedor.textContent = '';
  for (let i = 0; i < total; i += 1) {
    const punto = crear('span', 'bienvenida__punto');
    if (i <= indice) punto.classList.add('is-hecho');
    if (i === indice) punto.classList.add('is-actual');
    contenedor.appendChild(punto);
  }
}

function mostrarEscena(indice) {
  if (!escenaBienvenida) return;
  const escenas = BIENVENIDA;
  const escena = escenas[indice];
  if (!escena) return;

  escenaBienvenida.indice = indice;

  const titulo = document.getElementById('bienvenidaTitulo');
  const texto = document.getElementById('bienvenidaTexto');
  const avatar = document.getElementById('bienvenidaAvatar');
  const siguiente = document.getElementById('bienvenidaSiguiente');

  if (titulo) titulo.textContent = escena.titulo;
  if (avatar) aplicarPose(avatar, escena.pose, 210);
  pintarProgreso(indice, escenas.length);

  if (siguiente) {
    siguiente.textContent = indice === escenas.length - 1 ? 'Empezar' : 'Continuar';
  }

  if (texto) {
    escribirTexto(texto, escena.texto, () => {
      if (escenaBienvenida && escenaBienvenida.indice === indice) {
        escenaBienvenida.escribiendo = false;
      }
    });
  }
}

function avanzarEscena() {
  if (!escenaBienvenida) return;
  const total = BIENVENIDA.length;
  if (escenaBienvenida.indice >= total - 1) {
    cerrarBienvenida(true);
    return;
  }
  mostrarEscena(escenaBienvenida.indice + 1);
}

function cerrarBienvenida(marcar) {
  if (!escenaBienvenida) return;
  const anteriorFoco = escenaBienvenida.focoAnterior;
  escenaBienvenida.capa.remove();
  escenaBienvenida = null;
  if (marcar) marcarBienvenidaVista();
  if (anteriorFoco && typeof anteriorFoco.focus === 'function') anteriorFoco.focus();
}

function abrirBienvenida(forzar) {
  if (escenaBienvenida) return;
  if (!forzar && bienvenidaVista()) return;

  const capa = crear('div', 'asistente-bienvenida');
  capa.id = BIENVENIDA_ID;
  capa.setAttribute('role', 'dialog');
  capa.setAttribute('aria-modal', 'true');
  capa.setAttribute('aria-label', 'Presentación de CooperaLote');

  capa.innerHTML = `
    <div class="bienvenida__velo"></div>
    <div class="bienvenida__escena">
      <div class="bienvenida__marco" aria-hidden="true">
        <div class="bienvenida__avatar" id="bienvenidaAvatar"></div>
      </div>
      <div class="bienvenida__dialogo">
        <div class="bienvenida__nombre">Beely · Tu asistente</div>
        <h2 class="bienvenida__titulo" id="bienvenidaTitulo"></h2>
        <p class="bienvenida__texto" id="bienvenidaTexto"></p>
        <div class="bienvenida__progreso" id="bienvenidaProgreso" aria-hidden="true"></div>
        <div class="bienvenida__acciones">
          <button type="button" class="bienvenida__saltar" id="bienvenidaSaltar">Saltar</button>
          <button type="button" class="bienvenida__siguiente" id="bienvenidaSiguiente">Continuar</button>
        </div>
      </div>
    </div>`;

  document.body.appendChild(capa);

  escenaBienvenida = {
    capa,
    indice: -1,
    escribiendo: false,
    focoAnterior: document.activeElement
  };

  const siguiente = capa.querySelector('#bienvenidaSiguiente');
  const saltar = capa.querySelector('#bienvenidaSaltar');
  if (siguiente) siguiente.addEventListener('click', avanzarEscena);
  if (saltar) saltar.addEventListener('click', () => cerrarBienvenida(true));

  capa.addEventListener('click', (evento) => {
    if (evento.target.closest('button')) return;
    avanzarEscena();
  });

  capa.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      evento.stopPropagation();
      cerrarBienvenida(true);
      return;
    }
    if (evento.key === 'Enter' || evento.key === ' ') {
      if (evento.target.tagName === 'BUTTON') return;
      evento.preventDefault();
      avanzarEscena();
    }
    if (evento.key === 'Tab') {
      const focusables = Array.prototype.slice.call(
        capa.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')
      );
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
  });

  mostrarEscena(0);

  window.setTimeout(() => {
    const boton = capa.querySelector('#bienvenidaSiguiente');
    if (boton) boton.focus();
  }, 80);
}

/* ------------------------------------------------------------------ arranque */

function iniciar() {
  montarLanzador();

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    if (escenaBienvenida) return;
    if (panel && panel.classList.contains('is-open')) cerrarPanel();
  });

  if (!bienvenidaVista()) {
    window.setTimeout(() => abrirBienvenida(false), 350);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar);
} else {
  iniciar();
}

CooperaLote.openAssistant = abrirPanel;
CooperaLote.closeAssistant = cerrarPanel;
CooperaLote.toggleAssistant = alternarPanel;
CooperaLote.openAssistantBienvenida = () => abrirBienvenida(true);
CooperaLote.askAssistant = (texto) => {
  abrirPanel();
  enviarMensaje(texto);
};
