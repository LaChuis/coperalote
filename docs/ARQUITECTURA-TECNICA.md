# Arquitectura técnica del prototipo

Versión 1.0 · 28 de noviembre de 2026 · Complementa [arquitectura](arquitectura.md) (producto) y [decisiones](decisiones.md) (estratégicas).

Este documento describe **cómo está construido el código** del prototipo y qué decisiones lo gobiernan. No describe el producto final ni sustituye la especificación de `mockups/sistema.md`.

---

## 1. Estado y alcance

El prototipo es una **aplicación web estática sin paso de compilación**: se sirve por HTTP y funciona. No hay backend, ni base de datos, ni proceso de empaquetado. El estado vive en `localStorage` bajo la clave `cooperalote_v2_store`.

Consecuencia práctica: el guion de demostración se ejecuta abriendo `index.html` desde el servidor local (XAMPP o `npm run dev`) y no depende de red, de credenciales ni de una instalación.

---

## 2. Decisión: nativo estructurado, sin framework

**ADR-15 (técnico).** Se conserva JavaScript nativo con módulos ES, sin framework de interfaz ni empaquetador.

| Alternativa considered | Por qué se descartó |
|---|---|
| Vue 3 con build (Vite) | Exige `npm install` y un paso de compilación antes de cada demostración. La ventana de la convocatoria cerró el 13 de noviembre de 2026 y la presentación ante el Consejo Técnico no admite esa dependencia. |
| Vue 3 por CDN | Evita el build, pero obliga a reescribir las 25 pantallas como componentes y arriesga la fidelidad visual: las 50 láminas de `mockups/imgs/v2/` ya están casadas con el CSS actual. |
| Laravel + Vue + PostgreSQL (ADR-04) | Es el stack del **MVP**, no del prototipo. `docs/prototipo.md:28` indica que el prototipo no debe presentarse como backend implementado, y `docs/decisiones.md` ADR-04 lo deja "sujeto a competencias y mantenimiento". |
| React / Next.js | No aporta nada al problema actual (que es de arquitectura, no de componentes) y agrega el mayor costo de migracion. |

**Lo que sí se adopta del stack futuro:** el código se organiza con un **puerto de persistencia** (`src/data/repository.js`). Hoy lo implementa un adaptador sobre `localStorage`; cuando exista la API Laravel con Sanctum (ADR-04), se escribe un adaptador HTTP y **ni la interfaz ni las reglas de negocio cambian**.

---

## 3. Estructura del código

```
src/
  main.js                 Punto de entrada: publica la API y arranca la aplicacion.
  core/       Funciones puras sin DOM ni estado: unidades, fechas, dinero,
              vocabulario de estados, tipo Result, escapado de HTML, iconos.
  domain/     Reglas de negocio: balance e invariantes, lotes, folios, bitacora
              y operations/ (una operacion por archivo).
  data/       Persistencia: puerto (repository), adaptador, esquema, migraciones,
              escenarios de arranque y la API de estado que consume la interfaz.
  app/        Registro unico de pantallas, contrato de acciones, mecanismo de
              delegacion, router y operaciones de negocio.
  ui/         Interfaz: modales, avisos, panel de BeeLin, pasos, desplegables y
              componentes reutilizables (statCard, statsGrid, tabla, estadoVacio, ticket).
  screens/    Los 25 renderizadores, agrupados por area, con exportaciones
              nombradas; index.js los reune en el registro.
  assistant/  (en construccion) Motor de intenciones conversacional.
tests/        Pruebas con node:test (sin dependencias).
tools/        Utilerias de Node (servidor, auditoria de CSS, comprobacion en
              navegador, migraciones).
```

### El nucleo legado quedo en cero

Antes de esta fase, `js/` contenia 6,300 lineas de scripts clasicos que
publicaban en `window.CooperaLote`. Hoy **todo el nucleo son modulos ES** y el
unico archivo que queda en `js/` es la capa de DOM del asistente conversacional.

La conversion se hizo con `tools/migrar-modulos.mjs`, que es mecanica y
reproducible, y se verifico en cada paso con la suite de pruebas y el recorrido
completo en navegador. Ninguna pantalla cambio de comportamiento: el mismo
codigo, con sus mismas cadenas de HTML, vive ahora en un modulo.

### La interfaz se declara, no se programa en linea

La aplicacion no usa `onclick="window.CooperaLote..."`. Cada control declara que
hace con `data-action` y sus datos con `data-*`:

```html
<button class="btn-primary" data-action="navigate-to" data-target="P02">
```

Un solo escucha por tipo de evento atiende toda la interfaz
(`src/app/delegation.js`). El **contrato** —que es, la lista completa de todo lo
que el usuario puede provocar— vive aparte, en `src/app/acciones.js`, para poder
verificarse sin navegador. `tests/delegacion.test.js` falla si reaparece un
manejador en linea, si se usa una accion que no existe en el contrato, o si
queda una accion que nadie invoca.

### Los componentes se extraen sin cambiar un pixel

Las piezas repetidas de las plantillas (tarjetas de indicador, tablas, estados
vacios, comprobantes) viven en `src/ui/componentes.js`. Para que la extraccion
fuese segura se construyo una comprobacion objetiva:

```
node tools/capturar-pantallas.mjs antes.json
# ... refactor ...
node tools/capturar-pantallas.mjs antes.json despues.json
```

La herramienta renderiza las 25 pantallas con un estado determinista y compara
el HTML resultante. Durante la extraccion dio **"25 pantallas identicas"**, lo que
demonstra que el cambio fue solo de codigo. Ese mismo mecanismo es el que
permitio corregir, despues, los errores de contenido que la extraccion destapo
(una entrega "Recibida" se mostraba en ambar y un integrante con invitacion
pendiente aparecia como "Activo").

### Reglas de dependencia (se respetan en este orden)

```
core  <-  domain  <-  data
                ^
                |
              app
```

- `core/` no importa nada del proyecto. Son funciones puras: same input, same output.
- `domain/` importa de `core/`. **Nunca toca el DOM ni `localStorage`.**
- `data/` conoce el formato de almacenamiento; es la unica capa que lo manipula.
- `app/` coordina; las pantallas devuelven HTML, no manipulan estado.

### Qué se prohibió explícitamente

| Prohibido | Motivo |
|---|---|
| Que una pantalla escriba en `localStorage` | El estado debe pasar por operaciones que validan invariantes y dejan rastro en la bitacora. |
| Que una pantalla mute saldos | La bitácora C03b es "inmutable" solo si **toda** operación queda registrada. |
| Interpolar identificadores dentro de cadenas JavaScript | Superficie de inyección; se sustituye por atributos `data-*` y delegación de eventos. |
| Guardar una fecha ya formateada | Impide ordenar y filtrar por periodo (exigido en `sistema.md §6`). Se conserva la fecha ISO y la presentación se deriva. |

---

## 4. Reglas de negocio que el sistema no puede violar

Cada regla tiene una prueba que la vigila. La suite corre sin instalar nada:

```
npm test              # suite completa
npm run test:nucleo   # solo reglas de negocio y flujo
```

| Regla | Origen | Prueba |
|---|---|---|
| `entradas = salidas + pérdidas + existencias` | arquitectura.md:38 | `invariantes.test.js` |
| El mismo volumen no disponible en dos espacios | §2:48, §8:345 | `invariantes.test.js` |
| Lo comprometido no es disponible mientras se revisa | §7:300 | `invariantes.test.js` |
| Una diferencia no se convierte en merma ni vuelve al saldo | §7:304 | `invariantes.test.js` |
| Un cobro no modifica el inventario | §6 V06, §7:311 | `invariantes.test.js` |
| Registrar en el padrón no concede acceso | §2:11, §6 O02 | `invariantes.test.js` |
| El recorrido completo 100 → 20 → 80 con folios canónicos | §7 | `flujo-comercial.test.js` |
| Toda operación deja evento en la bitácora | §6 C03b | `flujo-comercial.test.js` |
| Toda pantalla registrada tiene renderizador y viceversa | §6 | `registro.test.js` |
| El guion completo funciona en un navegador real | docs/prototipo.md | `npm run comprobar` |
| No hay manejadores en linea ni acciones fuera de contrato | — | `delegacion.test.js` |

---

## 5. Migración del estado

La versión 7 del esquema se migró a la **versión 8**. La diferencia principal: los contadores pasaron a la semántica de "siguiente folio a emitir", se agregó la fecha ISO a cada registro, se normalizaron las denominaciones de estado y se agregó el consecutivo de la bitácora.

Las migraciones viven en `src/data/migrations.js` y son funciones de una versión a la siguiente. El repositorio **solo guarda cuando la cadena termina**; antes, un cambio de esquema borraba el estado del usuario sin aviso.

Escenarios de arranque (`src/data/seed.js`):

| Escenario | Uso |
|---|---|
| `demoInicial` | Estado vacío con contadores en 1: la primera producción es `PROD-0001`, la primera entrega `ENT-0001`, el primer lote `LOT-0001`, el primer pedido `PED-0001` y la primera salida `SAL-0001`. Es el que reproduce el guion de `docs/guia-mini-prueba.md`. |
| `primerIngreso` | Usuario sin espacio vinculado (sistema.md §2). La orientación inicial orienta el recorrido pero no concede permisos. |
| `casoBase` | Estado final de los recorridos 1 y 2 (100 kg recibidos, 20 kg despachados, 80 kg finales) para revisar las pantallas de balance con datos cargados. |

---

## 6. Cómo se ejecuta

```bash
npm install       # solo ESLint, Prettier y playwright-core; el prototipo no necesita nada mas
npm run dev       # servidor estatico en http://127.0.0.1:4173
npm test          # pruebas
npm run check     # lint + pruebas del nucleo
npm run comprobar # recorrido completo en un navegador real
```

`npm run comprobar` levanta el servidor, abre la aplicación en Chromium y ejecuta el guion de `docs/guia-mini-prueba.md`: registra la producción, la entrega, la recepción en báscula, el pedido, el despacho y el cobro, y verifica que aparezcan los folios canónicos y que la bitácora registre la actividad comercial. Es la comprobación que se debe ejecutar antes de cualquier demostración.

Los módulos ES no se cargan desde `file://`, por lo que **hay que servir el proyecto por HTTP** (XAMPP o `npm run dev`). Es la única razón por la que existe `tools/serve.mjs`.

---

## 7. Plan de fases

| Fase | Alcance | Estado |
|---|---|---|
| 0 | Red de seguridad: versionado, ESLint, Prettier, pruebas, ADR | Completada |
| 1 | Flujo: núcleo de dominio, puerto de persistencia, bitácora completa, registro único de pantallas | Completada |
| 2 | Arquitectura: módulos ES, delegación de eventos, componentes reutilizables | **Completada** |
| 3 | CSS: capas, eliminación de `!important`, unificación de métricas, impresión | **Parcial**: bugs y CSS muerto resueltos; falta partir en capas y reducir los `!important` |
| 4 | Pulido: accesibilidad, estados de §5, rol Revisión, exportación real | Pendiente |

Pendiente de la fase 2: extraer los componentes que hoy se repiten en las
plantillas (tarjetas de indicador, tablas, estados vacíos, comprobantes y
formularios). Eso requiere tocar las 25 pantallas, asi que conviene hacerlo
con la hoja de estilos ya divideda en capas.

### Estado del CSS

| Métrica | Antes | Ahora |
|---|---|---|
| Líneas | 4,253 | 3,681 |
| Clases sin uso | 21% | 0 (verificado por `npm run auditar-css`) |
| Tokens sin definir | `--shadow-md` | ninguno |
| `keyframes` sin definir | `pulse-attention` | ninguno |
| Impresión | ninguna | `@media print` para comprobantes y QR |
| Movimiento reducido | no contemplado | `prefers-reduced-motion` |

Pendiente de esta fase: partir la hoja en capas (`tokens/base/layout/components/screens/print`), reducir los `!important` —se concentran en dos capas superpuestas: `body.is-embedded` y `body.view-*`— y sacar los estilos en linea del marcado a clases.

---

## 8. Lo que este prototipo **no** es

- No es el backend de producción (ADR-04). El estado es local al navegador.
- No emite certificaciones ni autoriza pagos (arquitectura.md §"Límites de responsabilidad").
- No implementa sincronización real: la cola local de C02 es una simulación declarada.
- No cumple WCAG por el hecho de existir: es una meta verificable, no una declaración (sistema.md §4:108).
