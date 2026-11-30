# Asistente virtual de CooperaLote

Versión 1.0 · Corte: 28 de noviembre de 2026 · Alcance tecnológico del núcleo del asistente. El piloto con datos reales sigue sujeto a las puertas de decisión de [metodología](metodologia.md).

## Qué es y qué no es

Beely es el asistente que acompaña a la persona usuaria dentro de CooperaLote. Orienta, explica y lleva a la pantalla correcta; **no sustituye los registros oficiales, no certifica producto, no ordena pagos y no resuelve por su cuenta las diferencias de peso**.

El asistente tiene dos niveles de funcionamiento:

| Nivel | Dónde corre | Qué sabe | Qué cuesta |
|---|---|---|---|
| **Nivel 0 · local** | En el dispositivo, dentro de `src/assistant/` | El guion de la aplicación, las guías por tarea, los conceptos y el estado actual de la persona en la pantalla | Nada. No usa red |
| **Nivel 1 · servidor** | En la API, sobre el mismo motor | Lo mismo más los datos reales de la cuenta: saldos, entregas, lotes, pedidos, cobros y pendientes | Costo del alojamiento ya presupuestado en S01 |

El motor de intenciones es **el mismo en los dos niveles**: una función pura que recibe texto y contexto y devuelve una respuesta. Cambia de dónde salen los datos, no la lógica. Por eso el asistente **degrada con elegancia**: sin conexión sigue respondiendo con el Nivel 0 y nunca queda en silencio.

> No se incorpora un modelo de lenguaje generativo. La razón está registrada en [decisiones](decisiones.md) ADR-15: costo variable por uso, dependencia de red en el momento de mayor necesidad y tratamiento de datos personales de terceros que la documentación vigente no resuelve.

## Componentes

```
src/assistant/
├── normalize.js   Normalización del texto: minúsculas, sin acentos, sin signos, sin artículos.
├── lexicon.js     Frases que la persona escribe y la intención a la que corresponden.
├── intents.js     Coincidencia ponderada. Devuelve intención, confianza y datos capturados.
├── corpus.js      Contenido: bienvenida de 6 escenas, guías por tarea, conceptos y sugerencias por pantalla.
├── context.js     Reducción del estado a lo necesario para responder, y recorrido del usuario.
├── responder.js   Construcción de la respuesta: texto, pose, pasos, botón de acción y sugerencias.
├── escenas.js     Motor puro de escenas: poses por tono, encuadres (cuerpo vs rostro) y conversión de guías.
├── blacklist.js   Reglas que el asistente no puede romper.
├── resolve.js     Orquestador: texto + contexto → respuesta.
├── index.js       Superficie pública del núcleo.
└── browser.js     Publica la API en `window.CooperaLote.Assistant` para la interfaz.

src/ui/
├── asistente.js   Módulo ES de interfaz: panel de conversación, cutscene de bienvenida y fundido de poses.
└── recuerdo.js    Recuerdo de interfaz en localStorage (`cooperalote_bienvenida_v1`) fuera del esquema de negocio.

css/assistant.css  Estilos del panel, cutscene tipo novela visual y animaciones por pose.
```

El núcleo no toca el DOM, no guarda estado global y no hace llamadas de red. Por eso se puede probar igual en el navegador y en el servidor, y por eso las reglas que dependen del estado se verifican con pruebas automáticas y no con una revisión a ojo.

## Cutscene de bienvenida y poses reactivas

Al entrar por primera vez, el asistente muestra un recorrido breve de **6 escenas tipo novela visual** (`BIENVENIDA` en `src/assistant/corpus.js`):

1. **¡Hola! soy Beely** (`waving` · cuerpo completo)
2. **Para qué sirve** (`flying` · cuerpo completo)
3. **Cómo se usa** (`sign` · cuerpo completo)
4. **¿Por dónde empiezo?** (`asking` · primer plano)
5. **Cada botón explica** (`pointing` · cuerpo completo)
6. **Cuando quieras** (`thumbsup` · primer plano)

Los sprites de Beely tienen dos encuadres formalizados en `src/assistant/escenas.js`: **cuerpo completo (`cuerpo`)** y **primer plano (`rostro`)**. Tanto en el cutscene como en la cabecera del chat, el cambio de expresión usa fundido cruzado (`.asistente-avatar-capa`) y animaciones propias por pose, respetando `prefers-reduced-motion`. Al completarse o saltarse, `src/ui/recuerdo.js` guarda la marca para no repetirlo automáticamente, y el botón `↺` del chat permite volver a verlo cuando se desee.

## Cómo se decide qué responde

1. **Normalización.** El texto se pasa a minúsculas, se le quitan acentos y signos de puntuación y se calculan dos variantes: la literal y una sin artículos. Esto permite que "quiero levantar un pedido" coincida con "levantar pedido".
2. **Puntuación.** Cada intención declara frases. Una coincidencia vale el número de palabras de la frase: "qué es un lote" pesa más que "lote". Gana la intención con mayor puntuación.
3. **Filtro por espacio.** Solo se consideran las intenciones disponibles en el espacio abierto. El área comercial no recibe ayuda de recepción, y el productor no recibe ayuda de cobro. Es la traducción de los permisos por tarea de [sistema](../mockups/sistema.md).
4. **Filtro por permiso.** La lista de pantallas que la persona puede abrir la calcula el registro único de pantallas y viaja en la fotografía del contexto. Si la acción que corresponde a la respuesta no está permitida, el asistente lo dice y ofrece pedir el permiso en lugar de llevar a una pantalla que no puede abrir.
5. **Datos capturados.** Se extraen el peso en kilogramos y las referencias a hoy, ayer o mañana cuando aparecen.
6. **Respuesta.** El respondedor combina la intención con el contexto y devuelve texto breve, pasos numerados cuando la tarea lo requiere, un botón que lleva a la pantalla correspondiente y sugerencias para continuar.
7. **Control de reglas.** Todo el texto pasa por la lista negra antes de mostrarse.

## Recorrido del usuario

El asistente no espera a que le pregunten: en cada apertura propone el paso que corresponde al estado real de la persona.

| Espacio | Secuencia del recorrido |
|---|---|
| Acceso | Sin espacio → elegir o iniciar un espacio |
| Productor | Sin cosecha → registrar cosecha → preparar entrega → entrega en revisión → diferencia por revisar → al día |
| Organización | Sin productores → recibir entregas → formar lote → levantar pedido → al día |
| Comercial | Sin clientes → levantar pedido → cobro pendiente → al día |
| Gestión | Sin equipo → invitar responsables → al día |

La diferencia por revisar se muestra como pendiente con la diferencia explícita. **El asistente nunca la resuelve solo**: ofrece abrir la cola de pendientes o pasar la consulta a una persona.

## Preguntas frecuentes por pantalla

Cada pantalla tiene tres o cuatro sugerencias listas. Son botones: funcionan sin escribir y sin conexión.

| Pantalla | Sugerencias |
|---|---|
| A01 · Acceso | Quiero entrar · No recuerdo mi contraseña |
| P01 · Mi resumen | ¿Cuánto tengo? · Anotar mi cosecha · Preparar mi entrega |
| P02 · Mi producción | ¿Cómo la guardo? · Ver mis cosechas |
| P03 · Mis entregas | ¿Cómo la entrego? · Ver mis entregas |
| O03 · Recepción | Recibir en báscula · Poner un peso · ¿Qué reviso? |
| O05 · Inventario | ¿Cuánto hay en bodega? · ¿Qué está comprometido? |
| V04 · Nuevo pedido | Levantar un pedido · ¿Cómo calculo los kilos? |
| V06 · Cobro | Registrar un cobro · ¿Cuánto falta cobrar? |
| C02 · Pendientes | Ver pendientes · ¿Qué reviso? |
| G01 · Equipo | Agregar a alguien · Ver permisos |

El catálogo completo está en `src/assistant/corpus.js` y cubre las 25 pantallas.

## Reglas que el asistente no puede romper

Están implementadas en `src/assistant/blacklist.js` y verificadas por `tests/blacklist.test.js`. No son recomendaciones: son restricciones comprobadas.

1. **No afirma certificación, pureza ni grado de exportación.** Tampoco menciona normas técnicas que el sistema no maneja.
2. **No dice que algo quedó sincronizado con el servidor** si no hubo validación de servidor. Lo que sí afirma es que el registro quedó guardado en el dispositivo.
3. **No ejecuta ni anuncia operaciones financieras.** Registrar un cobro no cambia el inventario ni ordena transferencias bancarias, y el asistente no dice lo contrario.
4. **No inventa contactos de soporte.** La salida hacia una persona es una consulta registrada en la cola de pendientes, no un correo ni un teléfono inventado.
5. **No resuelve diferencias ni conflictos por su cuenta.**
6. **No cruza espacios ni permisos.** El contexto se construye con los datos del espacio abierto.

Las menciones en negativo sí se permiten: "revisado no significa certificación" es una aclaración obligatoria, no una afirmación. Por eso las reglas que dependen del matiz distinguen entre afirmar y negar.

## Cuando la persona necesita a una persona

El chat ofrece "Enviar al responsable del espacio". La consulta se registra en la cola de pendientes con su detalle, de modo que la persona responsable la ve en la pantalla C02 y responde por el canal que el espacio ya use. **No se crean datos de contacto que no existan en el equipo configurado.**

## Accesibilidad

El panel cumple las reglas de [sistema](../mockups/sistema.md) §4: área de diálogo con `role="dialog"` y etiqueta propia, registro de mensajes con `aria-live="polite"`, foco contenido dentro del panel mientras está abierto y devuelto al lanzador al cerrar, cierre con Escape, controles de 48 px de alto y áreas táctiles de 44 × 44 px, foco visible en todos los elementos y respeto a la reducción de movimiento.

El texto se inserta con `textContent`, nunca con `innerHTML` a partir de lo que escribe la persona.

## Qué falta

| # | Pendiente | Condición |
|---|---|---|
| 1 | Nivel 1 con datos reales del servidor | Requiere la API de sincronización descrita en [sincronización](sincronizacion_multidispositivo.md) |
| 2 | Historial de conversación entre dispositivos | Requiere el Nivel 1 |
| 3 | Voz | Fuera de alcance actual. La entrada por texto ya cubre el uso previsto |
| 4 | Idioma distinto del español | Decisión pendiente del equipo. Si se incorpora, cambia el léxico y el corpus, no el motor |
| 5 | Evaluación de la respuesta del asistente | Protocolo con las personas usuarias en las sesiones de usabilidad del M4 |

## Verificación

```
npm test                              # pruebas del núcleo, escenas, coherencia y asistente
npm run check                         # revisión estática y pruebas del núcleo
node tools/comprobar-asistente.mjs    # comprobación en navegador real (cutscene, poses y chat)
```

Las pruebas del asistente cubren la normalización, el catálogo de intenciones, el filtrado por espacio, la construcción del contexto, el recorrido del usuario, el motor de escenas y encuadres (`tests/escenas.test.js`), la coherencia entre el registro de pantallas, la ayuda contextual y las guías del corpus (`tests/coherencia.test.js`), la lista negra y la verificación en navegador real (`tools/comprobar-asistente.mjs`).
