/**
 * Lexico del asistente: frases que el usuario escribe y la intencion a la que
 * corresponden.
 *
 * Cada entrada declara en que espacios del sistema tiene sentido. El
 * asistente no ofrece acciones fuera del espacio abierto ni de los permisos
 * del usuario, de acuerdo con `mockups/sistema.md` (permisos por tarea).
 */

/**
 * @typedef {Object} IntentDefinition
 * @property {string} id            Identificador de la intencion.
 * @property {string[]} phrases     Frases normalizadas que la activan.
 * @property {string} [screen]      Pantalla a la que lleva la respuesta.
 * @property {string[]} [spaces]    Espacios donde la intencion aplica.
 * @property {string} [corpusKey]   Clave del texto largo en `corpus.js`.
 */

export const SPACES = Object.freeze(['productor', 'organizacion', 'comercial', 'gestion']);

export const ALL_SPACES = Object.freeze([...SPACES]);

/** @type {IntentDefinition[]} */
export const INTENTS = Object.freeze([
  {
    id: 'saludo',
    phrases: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'que tal'],
    spaces: ALL_SPACES
  },
  {
    id: 'ayuda_general',
    phrases: [
      'que puedes hacer',
      'como me ayudas',
      'que sabe hacer',
      'en que me ayudas',
      'ayuda',
      'ayudame',
      'funciones'
    ],
    spaces: ALL_SPACES
  },
  {
    id: 'saldo_propio',
    phrases: [
      'cuanto tengo',
      'mis kilos',
      'cuanta miel tengo',
      'mi saldo',
      'mi disponibilidad',
      'kilos disponibles',
      'tengo miel'
    ],
    screen: 'P01',
    spaces: ['productor']
  },
  {
    id: 'saldo_bodega',
    phrases: [
      'cuanto hay en bodega',
      'hay en bodega',
      'cuanto queda',
      'existencia',
      'inventario',
      'stock'
    ],
    screen: 'O05',
    spaces: ['organizacion', 'comercial']
  },
  {
    id: 'estado_entrega',
    phrases: [
      'como va mi entrega',
      'estado de mi entrega',
      'mi entrega',
      'mis entregas',
      'cuando reciben',
      'revisaron mi miel',
      'ya recibieron'
    ],
    screen: 'P03',
    spaces: ['productor']
  },
  {
    id: 'pendientes',
    phrases: ['pendientes', 'sin enviar', 'tareas pendientes', 'no he enviado', 'me falta enviar'],
    screen: 'C02',
    spaces: ALL_SPACES
  },
  {
    id: 'conflicto',
    phrases: [
      'conflicto',
      'me pide revisar',
      'no coincide',
      'descuadre',
      'diferencia de peso',
      'revisar diferencias'
    ],
    screen: 'C02',
    spaces: ALL_SPACES
  },
  {
    id: 'sin_conexion',
    phrases: [
      'no hay senal',
      'sin internet',
      'no me entra',
      'no carga',
      'no he podido',
      'sin conexion',
      'no me abre'
    ],
    screen: 'C02',
    spaces: ALL_SPACES
  },
  {
    id: 'tarea_cosecha',
    phrases: [
      'registrar mi cosecha',
      'anotar mi cosecha',
      'como anoto mi cosecha',
      'como registro mi cosecha',
      'registro mi cosecha',
      'anoto mi cosecha',
      'registrar produccion',
      'registro produccion',
      'anotar produccion',
      'mi produccion'
    ],
    screen: 'P02',
    corpusKey: 'cosecha',
    spaces: ['productor']
  },
  {
    id: 'tarea_entrega',
    phrases: [
      'como entrego mi miel',
      'entrego mi miel',
      'preparar entrega',
      'preparo mi entrega',
      'enviar mi miel',
      'envio mi miel',
      'entregar a la cooperativa',
      'mando mi miel',
      'nota de remision',
      'remision'
    ],
    screen: 'P03',
    corpusKey: 'entrega',
    spaces: ['productor']
  },
  {
    id: 'tarea_bascula',
    phrases: [
      'bascula',
      'como recibo',
      'recibo una entrega',
      'recibir entrega',
      'pesar',
      'recepcion',
      'pesaje',
      'recibir en bascula'
    ],
    screen: 'O03',
    corpusKey: 'bascula',
    spaces: ['organizacion']
  },
  {
    id: 'tarea_lote',
    phrases: [
      'formar lote',
      'formo un lote',
      'crear lote',
      'creo un lote',
      'como hago un lote',
      'armar un lote',
      'armo un lote',
      'lotes'
    ],
    screen: 'O04',
    corpusKey: 'lote',
    spaces: ['organizacion']
  },
  {
    id: 'tarea_pedido',
    phrases: [
      'crear pedido',
      'creo un pedido',
      'nuevo pedido',
      'levantar pedido',
      'levanto un pedido',
      'hago un pedido',
      'como vendo',
      'vendo miel',
      'vender miel'
    ],
    screen: 'V04',
    corpusKey: 'pedido',
    spaces: ['comercial', 'organizacion']
  },
  {
    id: 'tarea_despacho',
    phrases: [
      'despacho',
      'preparar entrega comercial',
      'preparo el despacho',
      'salida de pedido',
      'entregar pedido',
      'entrego el pedido'
    ],
    screen: 'V05',
    corpusKey: 'despacho',
    spaces: ['comercial']
  },
  {
    id: 'tarea_cobro',
    phrases: [
      'registrar cobro',
      'registro un cobro',
      'anoto el cobro',
      'cobrar',
      'cobro el pedido',
      'mi cobro',
      'cuanto me deben',
      'saldo por cobrar',
      'cobros'
    ],
    screen: 'V06',
    corpusKey: 'cobro',
    spaces: ['comercial']
  },
  {
    id: 'tarea_cliente',
    phrases: [
      'nuevo cliente',
      'registrar cliente',
      'registro un cliente',
      'directorio de clientes',
      'mis clientes'
    ],
    screen: 'V02',
    corpusKey: 'cliente',
    spaces: ['comercial']
  },
  {
    id: 'tarea_evidencia',
    phrases: [
      'evidencia',
      'adjuntar',
      'adjunto evidencia',
      'subo evidencia',
      'subir documento',
      'comprobante',
      'archivo',
      'fotos'
    ],
    screen: 'O06',
    corpusKey: 'evidencia',
    spaces: ['organizacion', 'productor']
  },
  {
    id: 'tarea_qr',
    phrases: [
      'compartir lote',
      'comparto el lote',
      'publicar',
      'publico el lote',
      'codigo qr',
      'consulta publica',
      'qr'
    ],
    screen: 'C01a',
    corpusKey: 'qr',
    spaces: ['organizacion']
  },
  {
    id: 'tarea_reporte',
    phrases: [
      'reporte',
      'exportar',
      'exporto el reporte',
      'saco un reporte',
      'csv',
      'balance',
      'historial',
      'bitacora'
    ],
    screen: 'C03a',
    corpusKey: 'reporte',
    spaces: ['organizacion', 'comercial']
  },
  {
    id: 'tarea_equipo',
    phrases: [
      'equipo',
      'permisos',
      'quien puede ver',
      'agregar a alguien',
      'agrego a alguien',
      'invito a alguien',
      'invitar',
      'integrantes'
    ],
    screen: 'G01',
    corpusKey: 'equipo',
    spaces: ['gestion', 'organizacion']
  },
  {
    id: 'tarea_config',
    phrases: ['configuracion', 'preferencias', 'ajustes', 'unidades', 'idioma'],
    screen: 'G02',
    corpusKey: 'configuracion',
    spaces: ALL_SPACES
  },
  {
    id: 'concepto_lote',
    phrases: ['que es un lote', 'para que sirve un lote', 'que significa lote'],
    corpusKey: 'concepto_lote',
    spaces: ALL_SPACES
  },
  {
    id: 'concepto_disponible',
    phrases: [
      'comprometido y disponible',
      'diferencia entre existencias',
      'fisico comprometido disponible',
      'que es el comprometido'
    ],
    corpusKey: 'concepto_disponible',
    spaces: ALL_SPACES
  },
  {
    id: 'concepto_provisional',
    phrases: [
      'provisional',
      'que significa pendiente',
      'guardado en este dispositivo',
      'por que no aparece mi registro'
    ],
    corpusKey: 'concepto_provisional',
    spaces: ALL_SPACES
  },
  {
    id: 'concepto_diferencia',
    phrases: ['que es una diferencia', 'diferencia por revisar', 'que pasa con la merma', 'merma'],
    corpusKey: 'concepto_diferencia',
    spaces: ALL_SPACES
  },
  {
    id: 'concepto_trazabilidad',
    phrases: ['que es trazabilidad', 'que muestra el qr', 'para que sirve el qr'],
    corpusKey: 'concepto_trazabilidad',
    spaces: ALL_SPACES
  },
  {
    id: 'concepto_permisos',
    phrases: ['como funcionan los permisos', 'quien ve mis datos', 'no puedo ver'],
    corpusKey: 'concepto_permisos',
    spaces: ALL_SPACES
  },
  {
    id: 'escalar',
    phrases: [
      'hablar con alguien',
      'hablar con una persona',
      'hablo con alguien',
      'con una persona',
      'persona real',
      'un humano',
      'reportar un problema',
      'no se',
      'no entiendo',
      'ayuda de una persona'
    ],
    screen: 'C02',
    corpusKey: 'escalar',
    spaces: ALL_SPACES
  }
]);

/** Devuelve la definicion de una intencion por su identificador. */
export function getIntentDefinition(id) {
  return INTENTS.find((intent) => intent.id === id) || null;
}
