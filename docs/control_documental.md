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

`node tools/comprobar-navegador.mjs` da **15 de 16 comprobaciones correctas**. Se corrió también sobre una **línea base sin los cambios del asistente** y el resultado es idéntico: los dos problemas que quedan **no son de este frente**.

| Problema | Dónde | Observación |
|---|---|---|
| `La salida se genera con el folio canonico SAL-0001` falla | `tools/comprobar-navegador.mjs:190` | La salida sí se crea: la bitácora la registra y el inventario queda en 80.00 kg. Lo que no aparece es la cadena `SAL-0001` en el texto de V05 en ese momento. Conviene revisar si la pantalla ya no muestra el folio o si la comprobación debe buscarlo en otro lugar |
| `Failed to load resource: 404` en consola | `tools/comprobar-navegador.mjs` | Al recorrer las 25 pantallas no aparece ninguna petición con error. Queda por localizar qué recurso se pide y falla |
| `Error: <path> attribute d: Expected number` | `js/screens/trazabilidad.js:129` | El código QR dibujado a mano tiene un atributo `d` mal formado. El navegador lo avisa por consola en C01a |

### Aviso de contenido en BeeLin

`js/ui.js` sigue haciendo afirmaciones que la documentación vigente prohíbe: grado de exportación, pureza de laboratorio, "trazabilidad total", la marca de la báscula y el nombre del productor visible en el código público. El asistente conversacional ya no lo hace, porque la lista negra lo impide y hay pruebas que lo vigilan. **Esa lista negra debe extenderse al texto de `BEELIN_CONTEXT_HELP`**, que es el mismo contenido en otra forma.

### Decisiones que siguen abiertas

| # | Decisión | Condición |
|---|---|---|
| 1 | ¿El asistente habla maya además de español? | Antes de ampliar el corpus. Cambia el léxico y el corpus, no el motor |
| 2 | Aviso de privacidad y responsable identificado | Antes de trabajar con datos personales reales (puerta G3 del M5) |
| 3 | Cotejo de los anexos 2B y 7 con la instancia convocante | M1 |
| 4 | Alcance de la sincronización: todas las pantallas o un subconjunto mínimo | Antes de empezar el trabajo de servidor |
| 5 | El costo del paquete de datos del teléfono lo paga la persona usuaria y no está en la solicitud | M1, y debe quedar dicho en el manual de uso |
