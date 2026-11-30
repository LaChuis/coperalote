/**
 * CooperaLote - Pruebas del registro unico de pantallas.
 *
 * El registro es la fuente de verdad de la navegacion. Estas pruebas detectan la
 * deriva entre el registro y lo que realmente se dibuja: si se anade una pantalla
 * sin registrarla, o se registra una pantalla que no existe, la suite falla.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  todasLasPantallas,
  getPantalla,
  pantallasDeRol,
  gruposDeRol,
  configDeRol,
  esPantallaPermitida,
  rolDePantalla,
  rolesSecundariosDePantalla,
  paraRoleNav,
  paraSidebarGrupos
} from '../src/app/registry.js';
import { RENDERIZADORES } from '../src/screens/index.js';
import { ICONS } from '../src/core/icons.js';

const nucleo = { SCREEN_RENDERERS: RENDERIZADORES, ICONS, ROLE_NAV: paraRoleNav((c) => ICONS[c] || ''), ROLE_SIDEBAR_GROUPS: paraSidebarGrupos((c) => ICONS[c] || '') };

test('toda pantalla registrada tiene un renderizador', () => {
  const renderers = nucleo.SCREEN_RENDERERS || {};
  for (const pantalla of todasLasPantallas()) {
    assert.ok(
      typeof renderers[pantalla.id] === 'function',
      `La pantalla ${pantalla.id} esta en el registro pero no tiene renderizador`
    );
  }
});

test('todo renderizador existente esta en el registro', () => {
  const registrados = new Set(todasLasPantallas().map((pantalla) => pantalla.id));
  for (const id of Object.keys(nucleo.SCREEN_RENDERERS || {})) {
    assert.ok(registrados.has(id), `El renderizador ${id} no esta en el registro de pantallas`);
  }
});

test('cada rol tiene su pantalla por defecto y sus grupos', () => {
  for (const rol of Object.keys(nucleo.ROLE_NAV || {})) {
    const config = configDeRol(rol);
    assert.ok(config, `El rol ${rol} no esta en el registro`);
    assert.ok(
      getPantalla(config.pantallaPorDefecto),
      `La pantalla por defecto ${config.pantallaPorDefecto} del rol ${rol} no existe`
    );
    for (const grupo of gruposDeRol(rol)) {
      assert.ok(grupo.titulo, `El grupo ${grupo.id} del rol ${rol} no tiene titulo`);
    }
  }
});

test('la guarda de rol coincide con el reparto del registro', () => {
  for (const pantalla of todasLasPantallas()) {
    assert.equal(esPantallaPermitida(pantalla.rol, pantalla.id), true);
    assert.equal(rolDePantalla(pantalla.id), pantalla.rol);
  }
  assert.equal(esPantallaPermitida('productor', 'V06'), false, 'El productor no opera ventas');
  assert.equal(esPantallaPermitida('organizacion', 'P02'), false, 'La organizacion no captura cosecha propia');
  assert.deepEqual(
    pantallasDeRol('revision').map((p) => p.id),
    ['O03', 'O04', 'O06', 'C03b'],
    'El rol revision accede a Por revisar, Lotes, Evidencias e Historial (sistema.md §2)'
  );
  assert.ok(rolesSecundariosDePantalla('O06').includes('revision'));
});

test('el registro genera la misma navegacion que el nucleo legado', () => {
  const resolverIcono = (clave) => nucleo.ICONS[clave] || '';
  const nav = paraRoleNav(resolverIcono);
  const grupos = paraSidebarGrupos(resolverIcono);

  for (const rol of Object.keys(nucleo.ROLE_NAV)) {
    assert.equal(nav[rol].roleTitle, nucleo.ROLE_NAV[rol].roleTitle, `Titulo de rol ${rol}`);
    assert.equal(
      nav[rol].workspaceName,
      nucleo.ROLE_NAV[rol].workspaceName,
      `Nombre de espacio del rol ${rol}`
    );
    assert.equal(
      nav[rol].defaultScreen,
      nucleo.ROLE_NAV[rol].defaultScreen,
      `Pantalla por defecto del rol ${rol}`
    );
    assert.equal(
      nav[rol].items.length,
      nucleo.ROLE_NAV[rol].items.length,
      `Cantidad de pantallas del rol ${rol}`
    );
    assert.equal(grupos[rol].length, nucleo.ROLE_SIDEBAR_GROUPS[rol].length, `Grupos del rol ${rol}`);
  }
});

test('los titulos de las pantallas del registro son los mismos del nucleo legado', () => {
  const resolverIcono = (clave) => nucleo.ICONS[clave] || '';
  const nav = paraRoleNav(resolverIcono);

  for (const rol of Object.keys(nucleo.ROLE_NAV)) {
    for (const item of nucleo.ROLE_NAV[rol].items) {
      const generado = nav[rol].items.find((i) => i.id === item.id);
      assert.ok(generado, `El rol ${rol} perdio la pantalla ${item.id}`);
      assert.equal(generado.title, item.title, `Titulo de ${item.id}`);
      assert.equal(generado.desc, item.desc, `Proposito de ${item.id}`);
    }
  }
});

test('cada pantalla pertenece a un rol con tareas habilitadas', () => {
  for (const pantalla of todasLasPantallas()) {
    assert.ok(pantalla.permisos.length > 0, `${pantalla.id} no declara permisos`);
    assert.ok(pantalla.proposito, `${pantalla.id} no declara proposito`);
    assert.ok(pantalla.icono, `${pantalla.id} no declara icono`);
  }
});

test('el reparto de pantallas por rol es el esperado', () => {
  assert.equal(pantallasDeRol('productor').length, 5);
  // C01a paso de ROL_PUBLICO a ROL_ORGANIZACION: es la pantalla de gestion
  // para publicar el QR (se llega desde O04), no la vista del comprador sin
  // sesion. Compartir ROL_PUBLICO con C01b le quitaba a la organizacion toda
  // la barra y el sidebar, dejandola sin boton para volver.
  assert.equal(pantallasDeRol('organizacion').length, 9);
  assert.equal(pantallasDeRol('comercial').length, 6);
  assert.equal(pantallasDeRol('revision').length, 4);
  assert.equal(pantallasDeRol('gestion').length, 2);
  assert.equal(pantallasDeRol('publico').length, 1);
  assert.equal(pantallasDeRol('acceso').length, 2);
});
