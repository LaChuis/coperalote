import js from '@eslint/js';
import globals from 'globals';

/**
 * CooperaLote - Configuracion de ESLint (flat config).
 *
 * Tres contextos con reglas distintas:
 *  - src/    : ES modules modernos, nucleo de dominio puro (sin DOM, sin Node).
 *  - js/     : scripts clasicos legados (IIFE sobre window.CooperaLote), en transicion
 *              hacia src/ durante la rearquitectura. Se endurecen en la Fase 2.
 *  - tests/  : pruebas node:test (ESM).
 *  - tools/  : utilerias de Node (ESM).
 */
export default [
  {
    ignores: ['node_modules/**', 'mockups/imgs/**', 'entregables/**', '.git/**'],
  },

  js.configs.recommended,

  // ---------------------------------------------------------------- src/
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-undef': 'error',
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-implicit-coercion': ['error', { boolean: false }],
      'no-param-reassign': 'error',
      'no-shadow': 'error',
      'no-return-await': 'error',
      'prefer-arrow-callback': 'error',
      'object-shorthand': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },

  // ------------------------------------------------------------------- js/
  {
    files: ['js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-undef': 'error',
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },

  // --------------------------------------------------------------- tests/
  {
    files: ['tests/**/*.js', 'tests/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
    },
  },

  // --------------------------------------------------------------- tools/
  {
    files: ['tools/**/*.js', 'tools/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      // Corre en Node (Playwright), pero sus callbacks se evaluan en el navegador,
      // de ahi que `window` y `document` sean validos dentro de `pagina.evaluate()`.
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      'no-undef': 'error',
      'no-console': 'off',
    },
  },

  // -------------------------------------------------- mockups (legacy js)
  {
    files: ['mockups/**/*.cjs'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'commonjs',
      // Corre en Node (Playwright), pero sus callbacks se evaluan en el navegador,
      // de ahi que `document` sea valido alli y no en este archivo.
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      'no-undef': 'error',
      'no-console': 'off',
    },
  },
];
