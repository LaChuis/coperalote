/**
 * Contexto del asistente: una reducción del estado del sistema a lo que hace
 * falta para responder.
 *
 * La función recibe una fotografía plana del store y devuelve un objeto nuevo.
 * No muta la entrada, no consulta el DOM y no hace llamadas de red, de modo
 * que el mismo contexto puede construirse en el navegador o en el servidor.
 */

/**
 * @typedef {Object} StoreSnapshot
 * @property {string} rol                 Espacio abierto: productor, organizacion, comercial, gestion o acceso.
 * @property {string} [pantalla]          Identificador de la pantalla activa.
 * @property {Object} [sesion]            Datos de la sesión local.
 * @property {Object} [productor]         Producción propia, cosechas y entregas.
 * @property {Object} [organizacion]      Bodega, lotes, pedidos, clientes y cola de pendientes.
 */

/** Estado inicial del recorrido por cada espacio. */
const JOURNEY_START = Object.freeze({
  acceso: {
    paso: 'sin_espacio',
    titulo: 'Todavía no tienes un espacio',
    siguiente: { screen: 'A02', label: 'Elegir o iniciar mi espacio' }
  },
  productor: {
    paso: 'sin_cosecha',
    titulo: 'Registra tu primera cosecha',
    siguiente: { screen: 'P02', label: 'Anotar mi cosecha' }
  },
  organizacion: {
    paso: 'sin_productores',
    titulo: 'Registra a los productores de tu espacio',
    siguiente: { screen: 'O02', label: 'Ir a Productores' }
  },
  comercial: {
    paso: 'sin_clientes',
    titulo: 'Registra tu primer cliente',
    siguiente: { screen: 'V02', label: 'Ir a Clientes' }
  },
  gestion: {
    paso: 'sin_equipo',
    titulo: 'Invita a tu equipo',
    siguiente: { screen: 'G01', label: 'Ir a Equipo y permisos' }
  }
});

function toNumber(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatKg(value) {
  return `${toNumber(value).toFixed(2)} kg`;
}

/** Detecta el paso del recorrido que corresponde al estado actual. */
export function computeJourney(snapshot) {
  const rol = snapshot.rol;
  const start = JOURNEY_START[rol] || JOURNEY_START.acceso;
  const productor = snapshot.productor || {};
  const organizacion = snapshot.organizacion || {};

  if (rol === 'productor') {
    const cosechas = Array.isArray(productor.cosechas) ? productor.cosechas : [];
    const entregas = Array.isArray(productor.entregas) ? productor.entregas : [];

    if (cosechas.length === 0) return start;

    if (entregas.length === 0) {
      return {
        paso: 'sin_entrega',
        titulo: 'Tu cosecha está registrada, falta enviarla',
        siguiente: { screen: 'P03', label: 'Preparar mi entrega' }
      };
    }

    const enCurso = entregas.find((entrega) => ['Enviada', 'En revisión'].includes(entrega.estado));
    if (enCurso) {
      return {
        paso: 'entrega_en_curso',
        titulo: `Tu entrega ${enCurso.id} está en revisión`,
        siguiente: { screen: 'P03', label: 'Ver el estado de mi entrega' }
      };
    }

    const conDiferencia = entregas.find((entrega) => entrega.estado === 'Con diferencia');
    if (conDiferencia) {
      return {
        paso: 'diferencia_por_revisar',
        titulo: `La entrega ${conDiferencia.id} tiene una diferencia por revisar`,
        siguiente: { screen: 'P03', label: 'Ver la diferencia' }
      };
    }

    return {
      paso: 'al_dia',
      titulo: 'Tu producción está al día',
      siguiente: { screen: 'P01', label: 'Ver mi resumen' }
    };
  }

  if (rol === 'organizacion') {
    const productores = Array.isArray(organizacion.productoresList)
      ? organizacion.productoresList
      : [];
    const recepciones = Array.isArray(organizacion.recepcionesPendientes)
      ? organizacion.recepcionesPendientes
      : [];
    const lotes = Array.isArray(organizacion.lotesList) ? organizacion.lotesList : [];
    const pedidos = Array.isArray(organizacion.pedidosList) ? organizacion.pedidosList : [];

    if (productores.length === 0) return start;

    if (recepciones.length > 0) {
      return {
        paso: 'recepciones_pendientes',
        titulo: `Tienes ${recepciones.length} entrega(s) por recibir`,
        siguiente: { screen: 'O03', label: 'Recibir en báscula' }
      };
    }

    if (lotes.length === 0) {
      return {
        paso: 'sin_lotes',
        titulo: 'Forma tu primer lote',
        siguiente: { screen: 'O04', label: 'Ir a Lotes' }
      };
    }

    if (pedidos.length === 0) {
      return {
        paso: 'sin_pedidos',
        titulo: 'Levanta tu primer pedido',
        siguiente: { screen: 'V04', label: 'Levantar un pedido' }
      };
    }

    return {
      paso: 'al_dia',
      titulo: 'El acopio está al día',
      siguiente: { screen: 'O01', label: 'Ver el resumen de operación' }
    };
  }

  if (rol === 'comercial') {
    const clientes = Array.isArray(organizacion.clientesList) ? organizacion.clientesList : [];
    const pedidos = Array.isArray(organizacion.pedidosList) ? organizacion.pedidosList : [];

    if (clientes.length === 0) return start;

    if (pedidos.length === 0) {
      return {
        paso: 'sin_pedidos',
        titulo: 'Levanta tu primer pedido',
        siguiente: { screen: 'V04', label: 'Levantar un pedido' }
      };
    }

    const porCobrar = pedidos.find(
      (pedido) => toNumber(pedido.totalMxn) - toNumber(pedido.cobradoMxn) > 0
    );
    if (porCobrar) {
      const saldo = toNumber(porCobrar.totalMxn) - toNumber(porCobrar.cobradoMxn);
      return {
        paso: 'cobros_pendientes',
        titulo: `El pedido ${porCobrar.id} tiene $${saldo.toFixed(2)} MXN por registrar`,
        siguiente: { screen: 'V06', label: 'Registrar el cobro' }
      };
    }

    return {
      paso: 'al_dia',
      titulo: 'No tienes cobros pendientes',
      siguiente: { screen: 'V01', label: 'Ver el resumen comercial' }
    };
  }

  if (rol === 'gestion') {
    const equipo = Array.isArray(organizacion.equipoList) ? organizacion.equipoList : [];
    if (equipo.length === 0) return start;
    return {
      paso: 'al_dia',
      titulo: 'Tu equipo está configurado',
      siguiente: { screen: 'G01', label: 'Ver equipo y permisos' }
    };
  }

  return start;
}

/** Junta todo lo que está esperando una acción, en un solo lugar. */
function collectPending(snapshot) {
  const productor = snapshot.productor || {};
  const organizacion = snapshot.organizacion || {};
  const pendientes = [];

  const cola = Array.isArray(organizacion.offlineQueue) ? organizacion.offlineQueue : [];
  for (const registro of cola) {
    pendientes.push({
      origen: 'cola',
      id: registro.id,
      tipo: registro.tipo,
      detalle: registro.detalle,
      estado: registro.estado
    });
  }

  const recepciones = Array.isArray(organizacion.recepcionesPendientes)
    ? organizacion.recepcionesPendientes
    : [];
  for (const recepcion of recepciones) {
    pendientes.push({
      origen: 'recepcion',
      id: recepcion.id,
      tipo: 'Recepción por confirmar',
      detalle: `${recepcion.productor || 'Productor'} · ${recepcion.kgDeclarados || 0} kg declarados`,
      estado: 'Por recibir'
    });
  }

  const evidencias = Array.isArray(organizacion.evidenciasList) ? organizacion.evidenciasList : [];
  for (const evidencia of evidencias) {
    if (evidencia.estadoRevision !== 'Revisado') {
      pendientes.push({
        origen: 'evidencia',
        id: evidencia.id,
        tipo: 'Evidencia por revisar',
        detalle: evidencia.archivo,
        estado: evidencia.estadoRevision
      });
    }
  }

  const entregas = Array.isArray(productor.entregas) ? productor.entregas : [];
  for (const entrega of entregas) {
    if (entrega.estado === 'Con diferencia') {
      pendientes.push({
        origen: 'diferencia',
        id: entrega.id,
        tipo: 'Diferencia por revisar',
        detalle: `${entrega.kgDeclarados || 0} kg declarados · ${entrega.kgBascula || 0} kg recibidos`,
        estado: 'Con diferencia'
      });
    }
  }

  return pendientes;
}

/**
 * Construye el contexto que consumen las respuestas.
 * @param {StoreSnapshot} snapshot
 */
export function buildContext(snapshot) {
  const source = snapshot || {};
  const productor = source.productor || {};
  const organizacion = source.organizacion || {};
  const sesion = source.sesion || {};

  const bodegaKg = toNumber(organizacion.bodegaKg);
  const comprometidoKg = toNumber(organizacion.comprometidoKg);

  const pedidos = Array.isArray(organizacion.pedidosList) ? organizacion.pedidosList : [];
  const saldoPorCobrar = pedidos.reduce((total, pedido) => {
    return total + Math.max(0, toNumber(pedido.totalMxn) - toNumber(pedido.cobradoMxn));
  }, 0);

  return {
    espacio: source.rol || 'acceso',
    pantalla: source.pantalla || 'A01',
    nombre: sesion.nombre || productor.nombre || organizacion.nombre || '',
    /**
     * Pantallas que la persona puede abrir en su espacio. Cuando es `null`,
     * no se aplica ninguna restricción. Lo calcula quien conoce los permisos
     * del espacio y viaja en la fotografía para que el núcleo no dependa de él.
     */
    pantallasPermitidas: Array.isArray(source.pantallasPermitidas)
      ? source.pantallasPermitidas
      : null,
    saldos: {
      propio: toNumber(productor.disponibleKg),
      enRevision: toNumber(productor.enRevisionKg),
      recibido: toNumber(productor.recibidaKg),
      enAclaracion: toNumber(productor.enAclaracionKg),
      bodega: bodegaKg,
      comprometido: comprometidoKg,
      disponible: Math.max(0, bodegaKg - comprometidoKg),
      saldoPorCobrar
    },
    conteos: {
      cosechas: Array.isArray(productor.cosechas) ? productor.cosechas.length : 0,
      entregas: Array.isArray(productor.entregas) ? productor.entregas.length : 0,
      lotes: Array.isArray(organizacion.lotesList) ? organizacion.lotesList.length : 0,
      pedidos: pedidos.length,
      clientes: Array.isArray(organizacion.clientesList) ? organizacion.clientesList.length : 0,
      productores: Array.isArray(organizacion.productoresList)
        ? organizacion.productoresList.length
        : 0
    },
    pendientes: collectPending(source),
    journey: computeJourney(source)
  };
}

/** Formatea un peso en kilogramos con dos decimales. */
export function formatWeight(value) {
  return formatKg(value);
}
