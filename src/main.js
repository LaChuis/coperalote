/**
 * CooperaLote - Punto de entrada de la aplicacion.
 *
 * Publica en window.CooperaLote la superficie que el nucleo legado y el
 * asistente conversacional siguen esperando, y conecta el registro de
 * pantallas con la navegacion.
 *
 * index.html carga unicamente este archivo; el resto son modulos ES.
 */

import { CooperaLote } from './core/global.js';
import { ICONS } from './core/icons.js';
import { escapeHtml } from './core/html.js';
import {
  getStore,
  saveStore,
  generateFolio,
  startFirstTimeFlow,
  resetSimulation,
  repo,
  ESCENARIOS,
  sincronizarEstadoRemoto
} from './data/estado.js';
import * as dominio from './domain/index.js';
import * as registro from './app/registry.js';
import { RENDERIZADORES } from './screens/index.js';
import { registrarRenderizadores } from './app/renderizadores.js';
import { init } from './app/app.js';
import { mostrarCargaInicial, ocultarCargaInicial } from './ui/transicion-panal.js';
import * as interfaz from './ui/interfaz.js';
import * as operaciones from './app/operaciones.js';
import './app/delegation.js';

// El router y las pantallas no se importan en circulo: el registro se inyecta.
registrarRenderizadores(RENDERIZADORES);

CooperaLote.ICONS = ICONS;
CooperaLote.escapeHtml = escapeHtml;
CooperaLote.getStore = getStore;
CooperaLote.saveStore = saveStore;
CooperaLote.generateFolio = generateFolio;
CooperaLote.startFirstTimeFlow = startFirstTimeFlow;
CooperaLote.resetSimulation = resetSimulation;
CooperaLote.SCREEN_RENDERERS = RENDERIZADORES;
CooperaLote.registro = registro;
CooperaLote.domain = { repo, ...dominio, escenarios: ESCENARIOS };

// La interfaz y las operaciones se publican para el asistente conversacional y
// para las pruebas, que las invocan como lo haria un clic.
Object.assign(CooperaLote, interfaz, operaciones);

const resolverIcono = (clave) => ICONS[clave] || '';

CooperaLote.ROLE_NAV = registro.paraRoleNav(resolverIcono);
CooperaLote.ROLE_SIDEBAR_GROUPS = registro.paraSidebarGrupos(resolverIcono);

// Arranque: el inventario de la organizacion ya no vive solo en este
// navegador (ver firebaseStateAdapter.js) -se espera la primera foto real
// antes de dibujar, para no mostrar un escenario local vacio por un
// instante y luego "saltar" al estado de verdad. Fuera del navegador (sin
// config de Firebase, como en las pruebas) esto resuelve de inmediato.
const stage = document.getElementById('viewContainer');
if (stage) stage.innerHTML = '<div class="card" style="padding:40px;text-align:center;color:var(--muted);">Cargando tu espacio…</div>';
const panalDeCargaActivo = mostrarCargaInicial();

await sincronizarEstadoRemoto();

// Arranque: la API ya esta publicada, de modo que la interfaz puede leerla.
init();

if (panalDeCargaActivo) ocultarCargaInicial();
