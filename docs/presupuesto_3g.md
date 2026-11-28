# Presupuesto de red para 3G

Versión 1.0 · Corte: 28 de noviembre de 2026 · Objetivos de diseño derivados de [arquitectura](arquitectura.md) y de [investigación](investigacion.md). **Son objetivos, no mediciones**: la calibración real depende de la medición de conectividad del M1.

## Por qué importa

El trabajo se hace en poblados de Quintana Roo, con redes de terceros y sin garantía de señal. Además, el **costo del paquete de datos del teléfono lo paga la persona usuaria** y no está incluido en la solicitud de apoyo ([finanzas](finanzas.md) §Costos no incluidos). Cada kilobyte que la aplicación gasta es un kilobyte que sale de la recarga de la persona.

Por eso la aplicación se trabaja **sin conexión primero** y sincroniza después, en lote y a petición.

## Estado actual del shell de la aplicación

| Parte | Tamaño medido | Nota |
|---|---|---|
| `index.html` + `css/app.css` + 11 módulos de `js/` | 415 KB sin comprimir | Núcleo que ya funciona en el dispositivo |
| `css/assistant.css` + `js/assistant-ui.js` | ≈ 19 KB sin comprimir | Panel de conversación del asistente |
| `src/assistant/` (núcleo puro) | ≈ 48 KB sin comprimir | Se carga como módulo, sin coste de red repetido |
| Sprites de BeeLin | 191 KB | Copia única; hoy existen dos carpetas idénticas |
| Tipografías | Externas | Se piden a un servidor externo en cada carga |

## Presupuestos propuestos

| Ítem | Presupuesto | Cómo se cumple |
|---|---|---|
| Primera carga sin caché | **≤ 180 KB comprimidos** | Servidor con compresión; el shell completo ronda los 100–115 KB comprimidos |
| Navegación entre pantallas | **0 bytes** | Toda la navegación ocurre en el dispositivo, sin peticiones |
| Petición de API | **≤ 30 KB** | Respuestas paginadas; nunca el historial completo |
| Lote de sincronización | **≤ 20 KB por envío** | Operaciones agrupadas y delta por cursor |
| Respuesta del asistente | **≤ 1.5 KB** | Respuestas breves; el detalle vive en la pantalla |
| Tipografías | Autoalojadas y recortadas | Se elimina la petición a un servidor externo en cada carga |
| Imágenes | WebP y carga diferida | Los PNG de las maquetas no forman parte del runtime |

## Medidas obligatorias

1. **Una sola conexión externa por carga.** Hoy las tipografías se piden a un servidor externo en cada visita. En una red de consumo limitado eso es un bloque de carga evitable. La solución es autoalojarlas con el subconjunto latino y `font-display: swap`.
2. **El precache del service worker incluye el shell completo.** La segunda visita no debe depender de la red para abrirse.
3. **El paquete de tipografías no se descarga por adelantado.** Se aplaza a la primera aparición.
4. **Nada de sincronización automática por cambio de campo.** Solo por acción de la persona o al recuperar la conexión con la aplicación abierta.
5. **Reintentos con espera creciente.** Un reintento inmediato en una red inestable gasta la recarga de la persona y no suele funcionar.
6. **La detección de red no se apoya en el indicador del sistema.** Un dispositivo puede estar "conectado" a una antena sin salida a internet. La señal se comprueba con una respuesta real.

## Medición real (tarea del M1)

Los valores de este documento son objetivos. La medición que los calibra es parte del diagnóstico de diciembre de 2026 de [plan estratégico](../plan_estrategico.md) y de [investigación](investigacion.md).

Para cada localidad de trabajo se registra:

| Dato | Cómo se obtiene | Para qué sirve |
|---|---|---|
| Latencia de ida y vuelta | Petición mínima a un punto estable | Dimensiona el número de vueltas de la sincronización |
| Velocidad de bajada y subida | Descarga y subida controladas | Dimensiona el presupuesto de bytes |
| Pérdida de paquetes y disponibilidad | Serie de peticiones durante una jornada | Dimensiona el reintento y la espera creciente |
| Operador y cobertura por horario | Observación y entrevista | Evita sincronizar en las horas de mayor carga |
| Consumo por sesión de trabajo | Medición del navegador y del sistema | Permite decirle a la persona cuánto gasta |

El instrumento son los **dos equipos de prueba** del presupuesto (E02) y los equipos existentes del equipo. Con la medición se decide si los presupuestos de este documento se sostienen o se ajustan a la baja.

## Qué se le dice a la persona usuaria

El manual de uso debe indicar, en lenguaje cotidiano:

- Que puede trabajar sin señal y que lo que registra se guarda en el teléfono.
- Que los registros se confirman al revisar la cola de pendientes, y que hasta entonces no suman a los saldos.
- Que conviene sincronizar al terminar la jornada.
- Que la aplicación se puede instalar en el teléfono y sigue abriendo sin señal.

## Impacto en el asistente

El asistente fue diseñado con estas restricciones desde el inicio:

- El motor es local: **no hace peticiones para responder**. Una pregunta en un campo sin señal se responde igual.
- Las respuestas son breves y el detalle se abre en la pantalla correspondiente, no dentro del chat.
- El historial de conversación no se envía a ningún servidor en esta etapa.
- La entrada de voz queda fuera de alcance: el reconocimiento de voz del dispositivo puede requerir descarga de modelos y no es fiable en red limitada.

## Pendientes

| # | Pendiente | Condición |
|---|---|---|
| 1 | Autoalojar y recortar las tipografías | Antes de la primera carga real en campo |
| 2 | Service worker con precache del shell | M1 |
| 3 | Migración del almacenamiento local a IndexedDB | M1 |
| 4 | Compresión en el servidor de la API | M3 |
| 5 | Medición de conectividad en las localidades | M1 |
| 6 | Coste por sesión medido y documentado | M1 |
