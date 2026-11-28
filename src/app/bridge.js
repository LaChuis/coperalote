/**
 * CooperaLote - Puente entre el nucleo legado y el nucleo de dominio.
 *
 * Este modulo es la costura de la migracion (patron strangler). El nucleo legado
 * (js/*.js) sigue siendo scripts clasicos que publican en window.CooperaLote;
 * este modulo les conecta el repositorio y las operaciones puras, de modo que
 * cualquier mutacion que haga la interfaz queda registrada en la bitacora y
 * validada contra los invariantes.
 *
 * En la fase 2 los scripts clasicos desaparecen y este puente se reduce al punto
 * de entrada de la aplicacion.
 */

import { createRepository } from '../data/repository.js';
import { createLocalStorageAdapter } from '../data/localStorageAdapter.js';
import {
  escenarioDemoInicial,
  escenarioCasoBase,
  escenarioPrimerIngreso
} from '../data/seed.js';
import * as dominio from '../domain/index.js';
import * as registro from './registry.js';
import './delegation.js';

const CooperaLote = (window.CooperaLote = window.CooperaLote || {});

const repo = createRepository(createLocalStorageAdapter(window.localStorage));

CooperaLote.domain = {
  repo,
  ...dominio,
  escenarios: {
    demoInicial: escenarioDemoInicial,
    casoBase: escenarioCasoBase,
    primerIngreso: escenarioPrimerIngreso
  }
};

const resolverIcono = (clave) => (CooperaLote.ICONS && CooperaLote.ICONS[clave]) || '';

CooperaLote.registro = registro;
CooperaLote.ROLE_NAV = registro.paraRoleNav(resolverIcono);
CooperaLote.ROLE_SIDEBAR_GROUPS = registro.paraSidebarGrupos(resolverIcono);
