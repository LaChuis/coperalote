/**
 * Contenido del asistente.
 *
 * Es material ya revisado por el equipo: la guía paso a paso del apicultor, el
 * guion de recorrido y las pantallas de `mockups/sistema.md`. Aquí se ordena
 * para poder consultarlo por intención.
 *
 * Reglas de redacción aplicadas en todo este archivo:
 *  - No se afirma certificación, pureza ni grado de exportación.
 *  - No se inventan contactos de soporte.
 *  - No se promete que algo ya quedó sincronizado con el servidor.
 *  - Las diferencias de peso se describen como pendientes de revisar.
 */

export const GUIDES = Object.freeze({
  cosecha: {
    titulo: 'Anotar tu cosecha',
    pasos: [
      'Abre "Mi producción" y toca "Anotar cosecha".',
      'Escribe los kilos. Si llevas guantes, usa los botones de +25 o +50.',
      'Confirma la fecha y la procedencia de la floración.',
      'Toca "Guardar".'
    ],
    aviso:
      'Si no hay señal, el registro se guarda en este dispositivo. No suma a tus saldos hasta que lo confirmes en la cola de pendientes.'
  },
  entrega: {
    titulo: 'Preparar la entrega',
    pasos: [
      'Abre "Mis entregas" y toca "Preparar entrega".',
      'Elige los kilos que vas a llevar.',
      'Anota quién maneja la camioneta para que llegue tu comprobante.',
      'Genera la nota. En la báscula te reciben con ese folio.'
    ],
    aviso: 'Enviada significa que remitaste el registro, no que ya lo hayan recibido.'
  },
  bascula: {
    titulo: 'Recibir en la báscula',
    pasos: [
      'Abre "Entregas" y elige la pestaña "Por recibir".',
      'Coloca el tambo, descuenta la tara y anota el peso neto.',
      'Si el peso no coincide con lo declarado, escribe el motivo.',
      'Confirma la recepción para que el lote registre su origen.'
    ],
    aviso:
      'Una diferencia se registra y se manda a revisión. No se convierte sola en merma ni cambia el saldo de quien entrega.'
  },
  lote: {
    titulo: 'Formar un lote',
    pasos: [
      'Abre "Lotes" y toca "Formar lote".',
      'Elige las entregas del mismo origen y fecha.',
      'Revisa la genealogía: de dónde salió cada parte.',
      'Confirma. La aportación de cada productor queda guardada.'
    ],
    aviso: 'Al vender el lote, la liquidación se calcula con el peso de cada aportación.'
  },
  pedido: {
    titulo: 'Levantar un pedido',
    pasos: [
      'Abre "Pedidos" y toca "Nuevo pedido".',
      'Elige el cliente y la fecha de entrega.',
      'Agrega las líneas. Recuerda la equivalencia: 40 unidades de 500 g son 20.00 kg.',
      'Captura el precio y confirma.'
    ],
    aviso: 'Al confirmar, esos kilos quedan comprometidos y todavía se pueden vender.'
  },
  despacho: {
    titulo: 'Preparar el despacho',
    pasos: [
      'Abre el pedido que vas a entregar.',
      'Revisa lo solicitado, lo preparado y lo pendiente por línea.',
      'Toca "Confirmar salida" una sola vez.',
      'Queda una sola salida vinculada al pedido.'
    ],
    aviso: 'La salida descuenta la existencia física de la bodega. El cobro va en otra pantalla.'
  },
  cobro: {
    titulo: 'Registrar un cobro',
    pasos: [
      'Abre "Cobros" y elige el pedido.',
      'Anota el monto que recibes hoy.',
      'Guarda el registro.'
    ],
    aviso:
      'Registrar un cobro no cambia el inventario y no ordena transferencias bancarias. Solo deja constancia de lo que recibiste.'
  },
  cliente: {
    titulo: 'Registrar un cliente',
    pasos: [
      'Abre "Clientes" y toca "Nuevo cliente".',
      'Escribe el nombre y el contacto autorizado.',
      'Guarda.'
    ],
    aviso: 'Los contactos no aparecen en el código QR ni se comparten entre espacios.'
  },
  evidencia: {
    titulo: 'Adjuntar evidencia',
    pasos: [
      'Abre "Evidencias" y toca "Adjuntar".',
      'Elige el archivo y el registro al que se relaciona.',
      'Guarda.'
    ],
    aviso:
      'Los archivos son privados. Revisado significa que alguien lo revisó, no que el producto quede certificado.'
  },
  qr: {
    titulo: 'Compartir un lote',
    pasos: [
      'Abre el lote y toca "Compartir".',
      'Elige qué campos autorizas a publicar.',
      'Activa la publicación y comparte el código.'
    ],
    aviso:
      'La consulta pública muestra producto, identificador del lote, organización y procedencia general autorizada. No muestra nombres, teléfonos ni domicilios.'
  },
  reporte: {
    titulo: 'Reportes e historial',
    pasos: [
      'Abre "Reportes" para ver entradas, salidas y existencia del periodo.',
      'Exporta en CSV o PDF cuando necesites un comprobante.',
      'Abre "Historial" para ver quién hizo cada cambio y por qué.'
    ],
    aviso: 'El historial no se borra. Cada ajuste queda con su motivo.'
  },
  equipo: {
    titulo: 'Equipo y permisos',
    pasos: [
      'Abre "Equipo y permisos".',
      'Invita a la persona responsable y define su alcance.',
      'Los permisos se dan por tarea: producción propia, recepción, inventario, ventas, revisión, exportación y gestión.'
    ],
    aviso:
      'Registrar a alguien en el padrón no le da acceso al sistema. Vincular el acceso es una acción aparte. El área comercial no modifica inventario ni permisos de forma automática.'
  },
  configuracion: {
    titulo: 'Preferencias',
    pasos: [
      'Abre "Configuración" y elige la pestaña de preferencias.',
      'Define idioma, zona horaria, unidad de peso y decimales.',
      'Guarda los cambios.'
    ],
    aviso: 'Guardar informa qué sección cambió y conserva lo que editaste si algo falla.'
  },
  escalar: {
    titulo: 'Preguntar a una persona',
    pasos: [
      'Escribe tu duda en el chat.',
      'Toca "Enviar al responsable del espacio".',
      'La duda queda registrada en la cola de pendientes para que la revise quien corresponda.'
    ],
    aviso:
      'No se inventan datos de contacto: la consulta se registra en el sistema y la ve el responsable del espacio.'
  }
});

export const CONCEPTS = Object.freeze({
  concepto_lote: {
    titulo: 'Qué es un lote',
    texto:
      'Un lote agrupa varias entregas del mismo origen para venderlas juntas. Guarda de dónde salió cada parte y qué peso aportó cada persona, para que al vender se pueda repartir con precisión.'
  },
  concepto_disponible: {
    titulo: 'Existencia, comprometido y disponible',
    texto:
      'Existencia física es lo que está en bodega. Comprometido es lo que ya está asignado a un pedido. Disponible es lo que puedes vender: existencia física menos comprometido.'
  },
  concepto_provisional: {
    titulo: 'Qué significa provisional',
    texto:
      'Un registro guardado sin conexión queda pendiente en tu dispositivo con una referencia temporal. No suma a tus saldos hasta que se revisa y se confirma. Revisa la cola de pendientes antes de cerrar sesión.'
  },
  concepto_diferencia: {
    titulo: 'Diferencia por revisar',
    texto:
      'Cuando el peso recibido no coincide con el declarado se guarda la diferencia y se pide un motivo. No se convierte sola en merma ni se descuenta del saldo de quien entrega: alguien tiene que revisarla.'
  },
  concepto_trazabilidad: {
    titulo: 'Qué muestra el código QR',
    texto:
      'Muestra producto, identificador del lote, organización y procedencia general autorizada. Es información declarada por la organización y no sustituye los registros oficiales.'
  },
  concepto_permisos: {
    titulo: 'Cómo funcionan los permisos',
    texto:
      'Cada persona entra con permisos por tarea. Puedes tener varias responsabilidades en el mismo espacio y el menú solo muestra lo que te corresponde. Si te falta un permiso, solicítalo a la persona responsable del espacio.'
  }
});

/**
 * Sugerencias cortas por pantalla. Se usan como botones dentro del chat para
 * que la persona elija sin escribir.
 */
export const SCREEN_CHIPS = Object.freeze({
  A01: ['Quiero entrar', 'No recuerdo mi contraseña'],
  A02: ['Crear mi espacio', 'Revisar una invitación'],
  P01: ['¿Cuánto tengo?', 'Anotar mi cosecha', 'Preparar mi entrega'],
  P02: ['¿Cómo la guardo?', 'Ver mis cosechas'],
  P03: ['¿Cómo la entrego?', 'Ver mis entregas'],
  P04: ['Ver un comprobante', '¿Qué documentos tengo?'],
  O01: ['Recibir una entrega', 'Formar un lote', '¿Cuánto hay en bodega?'],
  O02: ['Registrar un productor', 'Vincular acceso'],
  O03: ['Recibir en báscula', 'Poner un peso', '¿Qué reviso?'],
  O04: ['Formar un lote', 'Ver el origen'],
  O05: ['¿Cuánto hay en bodega?', '¿Qué está comprometido?'],
  O06: ['Adjuntar evidencia', '¿Qué está en revisión?'],
  V01: ['Ver pedidos', 'Ver cobros'],
  V02: ['Nuevo cliente', 'Ver clientes'],
  V03: ['Ver pedidos', '¿Cuál está listo?'],
  V04: ['Levantar un pedido', '¿Cómo calculo los kilos?'],
  V05: ['Preparar el despacho', 'Ver qué falta'],
  V06: ['Registrar un cobro', '¿Cuánto falta cobrar?'],
  C01a: ['Compartir el lote', '¿Qué se publica?'],
  C01b: ['¿Qué muestra el QR?'],
  C02: ['Ver pendientes', '¿Qué reviso?'],
  C03a: ['Exportar reporte', 'Ver balance'],
  C03b: ['Ver historial', '¿Quién hizo este cambio?'],
  G01: ['Agregar a alguien', 'Ver permisos'],
  G02: ['Preferencias', 'Ayuda']
});

/** Preguntas frecuentes que se ofrecen al abrir el chat. */
export const OPENING_CHIPS = Object.freeze([
  '¿Qué puedo hacer aquí?',
  '¿Cuál es mi siguiente paso?',
  '¿Cómo registro mi cosecha?',
  '¿Cómo entrego mi miel?'
]);

/**
 * Recorrido de bienvenida. Se reproduce la primera vez que entra la persona.
 *
 * Los encuadres alternan a propósito: plano general y primer plano, como en
 * una novela visual. Cada escena dice una sola cosa y la pose acompaña al tono.
 */
export const BIENVENIDA = Object.freeze([
  {
    id: 'hola',
    pose: 'waving',
    titulo: '¡Hola! soy Beely',
    texto:
      'Te voy a acompañar en CooperaLote. Tócame cuando quieras que te explique algo.'
  },
  {
    id: 'proposito',
    pose: 'flying',
    titulo: 'Para qué sirve',
    texto:
      'Aquí anotamos la miel de tu apiario: cuánto sacaste, de dónde salió y a quién se la entregaste.'
  },
  {
    id: 'uso',
    pose: 'sign',
    titulo: 'Cómo se usa',
    texto:
      'Registras tu cosecha, preparas la entrega y sigues tu lote. Y funciona aunque no haya señal.'
  },
  {
    id: 'empiece',
    pose: 'asking',
    titulo: '¿Por dónde empiezo?',
    texto:
      'Dime qué necesitas y te llevo a la pantalla correcta. También puedes preguntarme lo que quieras.'
  },
  {
    id: 'botones',
    pose: 'pointing',
    titulo: 'Cada botón explica',
    texto: 'Cuando toques un botón, te digo qué hace y qué conviene revisar.'
  },
  {
    id: 'cierre',
    pose: 'thumbsup',
    titulo: 'Cuando quieras',
    texto: 'Pregúntame en cualquier momento. ¡Aquí estaré!'
  }
]);
