# Control documental y pendientes

Versión 2.0 · 4 de noviembre de 2026 · Alcance tecnológico aprobado por el equipo. Metas, adquisiciones y servicios todavía sujetos a validación.

## Cambio de alcance

La versión 2.0 sustituye dentro de `docs` el modelo híbrido de venta de miel y software por un proyecto exclusivamente tecnológico para organizaciones existentes. Cambia presupuesto, decisiones, arquitectura, métricas y escenarios. El equipo confirmó cinco integrantes, ningún aliado, ausencia de desarrollo y destino del apoyo exclusivamente a equipamiento y servicios.

El maestro anterior ya no estaba en `docs` al iniciar esta revisión; su contenido se encuentra en `README.md` en la raíz. Se crea aquí una síntesis maestra actualizada para mantener el alcance de edición aprobado dentro de `docs`.

## Alcance de esta entrega

El índice vigente es [documento maestro](documento_maestro_cooperalote.md). La raíz `README.md`, `plan_estrategico.md`, el PowerPoint y el ZIP anteriores no se actualizan en esta revisión y contienen el enfoque previo. No utilizarlos como expediente coherente con la versión 2.0 hasta armonizarlos. No se ha iniciado programación ni generado el prototipo.

## Pendientes que no se deben presentar como hechos

1. Inventario de laptops: lista vacía, cantidades y características sin precisar.
2. Dos estaciones nuevas y demás compras: necesidad por demostrar y cotizar.
3. Elegibilidad: anexos y rubros de gasto aún sin cotejo íntegro.
4. Aliado de prueba: por contactar y formalizar.
5. Prototipo: especificado, no construido.
6. Precio, ingresos, rentabilidad y mejora ambiental: por validar.
7. Roles nominales y horas aportadas: por acordar entre cinco integrantes.

Cada futura revisión debe registrar versión, fecha, motivo, evidencia y autor de aprobación. Eliminar una cifra desactualizada no convierte el supuesto nuevo en dato verificado.

## Aviso de coordinación entre frentes de trabajo

28 de noviembre de 2026. Dos frentes han trabajado sobre el mismo árbol en paralelo. Este aviso deja por escrito qué se construyó, qué se toca y qué queda pendiente, para que ninguno rompa el trabajo del otro.

### Entregado: asistente conversacional

| Qué | Dónde | Condición que debe respetarse |
|---|---|---|
| Motor de intenciones, corpus, contexto, lista negra y reglas | `src/assistant/` | **Sin DOM, sin `localStorage`, sin red.** Es núcleo puro, igual que `core/` y `domain/`. Todo lo que necesite el estado entra en la fotografía del contexto |
| Publicación de la API en el navegador | `src/assistant/browser.js` | Publica en `window.CooperaLote.Assistant` y dispara el evento `cooperalote:assistant-ready` |
| Panel de conversación | `js/assistant-ui.js` y `css/assistant.css` | Script clásico que se apoya en `window.CooperaLote`; monta su propio contenedor y no toca el marcado de `index.html` |
| Tres líneas de conexión | `index.html` | `<link>` de `css/assistant.css`, `<script>` de `js/assistant-ui.js` y `<script type="module">` de `src/assistant/browser.js`. Nada más |

El motor se apoya en `CooperaLote.registro.esPantallaPermitida` para no ofrecer acciones fuera de permiso. Si esa función cambia de nombre o de firma, hay que actualizar `js/assistant-ui.js`, porque de lo contrario el asistente deja de filtrar por permiso.

El mismo motor debe servir para el Nivel 1 (datos reales del servidor) sin cambiar la interfaz: cambia de dónde salen los datos, no la lógica.

### Arreglado en este frente

- `tools/serve.mjs` ya servía todos los archivos: verificado con peticiones reales a `css/app.css`, `css/assistant.css`, `js/assistant-ui.js` y `src/assistant/browser.js`.
- `eslint.config.js`: el contexto de `tools/**` declaraba solo `globals.node`, pero los callbacks de `pagina.evaluate()` se ejecutan en el navegador. Se añadió `globals.browser` con el mismo criterio que ya se usaba para `mockups/**/*.cjs`. Con eso `npm run check` queda en cero errores.

### Estado de la comprobación en navegador

`node tools/comprobar-navegador.mjs` da **24 de 24 comprobaciones correctas** y ninguna pantalla genera errores de consola.

Los tres problemas que este aviso recogía están resueltos:

| Problema | Causa | Resolución |
|---|---|---|
| `La salida se genera con el folio canonico SAL-0001` falla | La comprobación buscaba la cadena en el texto de V05. La salida sí se creaba, pero el folio solo aparecía en la bitácora | La comprobación ahora lee `salidasHistorial` del estado **y** verifica que el folio se vea en pantalla. V03 y V05 muestran el folio de salida |
| `Failed to load resource: 404` en consola | El navegador pedía `/favicon.ico` y no existía | Se añadió `imgs/favicon.svg` con la marca hexagonal y su enlace en `index.html` |
| `Error: <path> attribute d: Expected number` en `js/screens/trazabilidad.js:129` | Un icono con una ruta mal formada. El QR dibujado a mano con `<rect>` no es la causa | Se corrigió el icono de engranaje de `settings` (le faltaba el parámetro `y` del arco). El QR ya usa `<rect>` y es válido |

### Aviso de contenido en BeeLin

`BEELIN_CONTEXT_HELP` y la guía de `src/ui/interfaz.js` seguían afirmando cosas que la documentación prohíbe. Ya no: hay un auditor (`npm run auditar-texto`) que aplica las mismas reglas de la lista negra del asistente al texto de la interfaz, y una prueba (`tests/texto.test.js`) que lo vigila.

Se retiraron 31 afirmaciones: "Grado Exportación", "100% miel pura de monte", "Báscula Torrey", "Norma EU", "SHA-256", "HMF", "APROBADO PARA EXPORTACIÓN", "Certificados sanitarios" y "trazabilidad total". El informe de laboratorio ahora se presenta como documento declarado que no constituye certificación.

### Aviso de coordinacion entre frentes de trabajo (actualizado)

28 de noviembre de 2026, segunda tanda. La rearquitectura del nucleo a modulos ES quedo completa:

| Qué | Dónde | Condición que debe respetarse |
|---|---|---|
| Nucleo de dominio, datos, pantallas e interfaz | `src/core`, `src/data`, `src/domain`, `src/screens`, `src/ui` | Modulos ES. Sin scripts clasicos salvo `js/assistant-ui.js` |
| Registro de renderizadores | `src/app/renderizadores.js` | El router y las pantallas **no** se importan en circulo: el registro se inyecta desde `src/main.js`. Si se rompe esa indireccion, aparece un ciclo de importacion |
| Contrato de acciones | `src/app/acciones.js` | Toda accion nueva se declara aqui y se vigila con `tests/delegacion.test.js` |
| Herramientas de migracion | `tools/migrar-modulos.mjs`, `tools/migrar-delegacion.mjs` | Documentan como se hizo la conversion. **No volver a ejecutar `git checkout --` sobre archivos que otra sesion este editando**: en la tanda anterior se perdio un cambio local de `js/screens/trazabilidad.js` de esa forma |

### Decisiones que siguen abiertas

| # | Decisión | Condición |
|---|---|---|
| 1 | ¿El asistente habla maya además de español? | Antes de ampliar el corpus. Cambia el léxico y el corpus, no el motor |
| 2 | Aviso de privacidad y responsable identificado | Antes de trabajar con datos personales reales (puerta G3 del M5) |
| 3 | Cotejo de los anexos 2B y 7 con la instancia convocante | M1 |
| 4 | Alcance de la sincronización: todas las pantallas o un subconjunto mínimo | Antes de empezar el trabajo de servidor |
| 5 | El costo del paquete de datos del teléfono lo paga la persona usuaria y no está en la solicitud | M1, y debe quedar dicho en el manual de uso |
