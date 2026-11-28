# Sincronización multidispositivo

Versión 1.0 · Corte: 28 de noviembre de 2026 · Especificación de trabajo derivada de [arquitectura](arquitectura.md) y de `mockups/sistema.md`. La API correspondiente todavía no está construida.

## Objetivo

Que la misma cuenta vea lo mismo desde el teléfono y desde la computadora, sin que ninguna persona pierda lo que ya registró y sin que un cambio hecho sin conexión pise un cambio hecho en otro equipo.

## Principios

1. **El servidor es la autoridad.** Lo que no ha pasado por el servidor no es definitivo. Inventario, liberaciones y pagos solo son definitivos tras la validación del servidor.
2. **Cada escritura lleva una identidad propia.** El cliente genera un identificador único por operación y por organización. Un reenvío con el mismo identificador no duplica nada.
3. **Las diferencias se revisan.** Un conflicto de inventario no se resuelve con la última modificación: se muestra y alguien decide.
4. **El filtro de interfaz no basta.** El aislamiento entre organizaciones se aplica en el servidor y en la base de datos, no en las pantallas.

## Modelo de datos

Toda tabla de negocio lleva `organization_id`, `updated_at`, `rev` (número de revisión para bloqueo optimista) y `deleted_at`. Las entidades son las del [documento maestro](documento_maestro_cooperalote.md) y del prototipo:

| Entidad | Campos que importan | Regla |
|---|---|---|
| `users` | Identificador, correo, contraseña, estado | El correo identifica a la persona; una cuenta puede tener varias responsabilidades |
| `organizations` | Identificador, nombre, municipio, código de invitación | Espacio de trabajo con sus permisos |
| `organization_members` | Persona, organización, tareas permitidas, estado | **Permisos por tarea**, no por rol. Alta en padrón y acceso son cosas distintas |
| `invitations` | Código, organización, alcance, vigencia | Permite vincular acceso sin dar de alta en el padrón |
| `producers` | Identificador, nombre, procedencia, estado | Padrón de la organización |
| `clients` | Identificador, nombre, contacto autorizado | Los contactos no se publican en la consulta por código |
| `deliveries` | Identificador, productor, fecha, kg declarados, kg recibidos, motivo de diferencia, estado | Estados: Borrador, Enviada, En revisión, Recibida, Con diferencia, Cancelada |
| `lots` | Identificador, producto, fecha, procedencia, entradas, salidas, existencia | Genealogía con aportaciones por productor |
| `lot_contributions` | Lote, entrega, productor, kg | Permite repartir con precisión y conservar el origen de cada parte |
| `movements` | Lote, tipo, cantidad, actor, comprobante | Transacción atómica. No permite existencia negativa |
| `evidence` | Tipo, fecha, autor, archivo privado, registro vinculado | Los archivos son privados y no se publican en la consulta por código |
| `audit_events` | Actor, hora, operación, referencia, motivo, comparación | Solo se agrega. No se borra |
| `sync_cursors` | Persona, espacio, última posición confirmada | Permite sincronizar solo lo que cambió |

## Identidad y sesión

- Sesión con cookie y protección CSRF, sobre el esquema de sesión que ya se aprobó para el producto. Menos tráfico que un token y encaja con la aplicación web instalable.
- Recuperación de acceso por correo. El mensaje de recuperación no contiene la contraseña.
- Cierre de sesión: antes de salir, la aplicación avisa de los registros que siguen pendientes y ofrece enviarlos.
- La sesión vencida conserva el trabajo en curso y **no promete sincronización** que no ocurrió.

## Cola de trabajo sin conexión

Cada registro capturado sin conexión entra en la cola con:

| Campo | Contenido |
|---|---|
| `client_uuid` | Identificador único de la operación, generado en el dispositivo |
| `organization_id` | Espacio al que pertenece |
| `tipo` | Cosecha, entrega, recepción, movimiento, pedido, despacho, cobro, consulta |
| `payload` | Datos capturados |
| `estado` | Pendiente · Enviando · Requiere revisión · Rechazado · Confirmado |
| `intentos` | Número de envíos realizados |
| `creado`, `actualizado` | Marcas de tiempo |

**Idempotencia.** `client_uuid` es único dentro de la organización. Si el servidor ya procesó ese identificador, devuelve el resultado guardado en lugar de aplicar la operación otra vez. Esto evita duplicar kilos cuando hay reintentos, mala señal o un doble toque.

**Envío.** La sincronización se dispara por acción explícita de la persona o al recuperar la conexión con la aplicación abierta. Nunca por cada cambio de un campo: en una red de consumo limitado, sincronizar en cada pulsación desperdicia datos y batería.

**Lote.** Las operaciones pendientes se envían agrupadas. Cada respuesta dice qué quedó confirmado, qué requiere revisión y qué fue rechazado, con el motivo. La persona ve el resultado sin abrir cada registro.

**Revalidación.** Al sincronizar, el servidor vuelve a comprobar permisos, estados y disponibilidad. Un registro que ya no es válido no se guarda: se marca como rechazado con la razón.

## Conflictos

El servidor compara la revisión del cliente con la revisión vigente del registro:

| Situación | Respuesta |
|---|---|
| La revisión coincide | Se aplica y se confirma |
| El registro cambió y la persona no lo editó en el dispositivo | Se acepta el cambio del servidor y se avisa |
| El registro cambió y la persona sí lo editó en el dispositivo | **No se resuelve solo.** Se devuelven las dos versiones para que la persona elija |
| El saldo no alcanza para la salida | Se rechaza con el motivo. No se registra como merma |

Esta es la aplicación directa de la regla de [arquitectura](arquitectura.md): los conflictos de inventario se revisan, no se resuelven con el último cambio.

## Aislamiento entre organizaciones

- La aplicación se conecta con un rol de base de datos **sin propiedad de tablas y sin `BYPASSRLS`**.
- Las políticas de seguridad por fila filtran por `organization_id` y por las tareas del miembro.
- Las pruebas de aislamiento abarcan **la API, los archivos privados, las exportaciones y las tareas de fondo**. Un filtro en la interfaz no es una prueba.
- El contexto del asistente se arma en el servidor con los mismos filtros. Una pantalla puede pedir ayuda, pero nunca recibe datos de otro espacio.

## Dispositivo perdido

El servidor conserva lo que ya confirmó. Lo que no llegó a salir del teléfono sí se pierde, y por eso:

1. Al cerrar la sesión se avisa de lo pendiente y se ofrece enviarlo.
2. Al volver a entrar, si hay registros sin enviar en el dispositivo, aparecen señalados antes de dejar escribir.
3. El manual de uso indica que conviene sincronizar al terminar la jornada, sobre todo si el equipo se comparte.

## Costo de los datos

El costo del paquete de datos del teléfono lo paga la persona usuaria y **no está incluido en la solicitud de apoyo** ([finanzas](finanzas.md)). Por eso el diseño prioriza el trabajo sin conexión, el envío agrupado y las respuestas cortas. Los presupuestos concretos están en [presupuesto 3G](presupuesto_3g.md).

## Qué falta

| # | Pendiente | Depende de |
|---|---|---|
| 1 | Migraciones y políticas de seguridad por fila | Definición del servidor de pruebas en S01 |
| 2 | API de operaciones con `client_uuid` e idempotencia | 1 |
| 3 | Endpoint de sincronización por cursor | 1 |
| 4 | Estados completos de la cola y su pantalla | 2 y 3 |
| 5 | Recuperación de acceso y sesión vencida | 1 |
| 6 | Pruebas de aislamiento con dos organizaciones ficticias | 2 |
| 7 | Exportación real en CSV y PDF | 2 |
| 8 | Carga real de archivos privados | 2 |
| 9 | Código de consulta pública por identificador opaco | 2 |
| 10 | Revisión externa de seguridad (S04) | Todos los anteriores |

Los puntos 1 a 9 deben estar cerrados **antes** de la puerta G3 del M5, que exige que no haya fallos críticos abiertos antes de trabajar con datos reales.
