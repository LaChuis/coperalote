# Registro de decisiones estratégicas y técnicas

Versión 2.0 · 4 de noviembre de 2026 · Alcance tecnológico aprobado por el equipo. Metas, adquisiciones y servicios todavía sujetos a validación.

La reorientación a software, organizaciones existentes y equipamiento/servicios fue aprobada por el equipo en la conversación. Las siguientes especificaciones y cantidades son propuestas de ejecución, no aprobación institucional.

| ID | Decisión | Justificación / condición de revisión |
|---|---|---|
| ADR-01 | Desarrollar software para organizaciones apícolas existentes | El equipo no adquiere ni procesa miel; no hay aliados confirmados |
| ADR-02 | Piloto tecnológico de seis meses en Chetumal | Comienza con recursos y autorización; adaptar a plazos oficiales; conseguir participante es un hito pendiente |
| ADR-03 | MVP de productores, entregas, lotes, inventario y QR | Validar tareas antes de ampliar; las presentaciones de miel las define cada organización |
| ADR-04 | Monolito modular Laravel/Vue/PostgreSQL | Propuesta coherente con antecedentes, sujeta a competencias y mantenimiento |
| ADR-05 | Diseñar aislamiento entre organizaciones desde el inicio | Probar con dos organizaciones ficticias; iniciar uso real con una si acepta |
| ADR-06 | Captura offline provisional con idempotencia | Servidor valida permisos, conflictos y estados; prototipo no simula como real una sincronización no implementada |
| ADR-07 | Genealogía relacional y evidencia documental | Evita complejidad de blockchain; los registros requieren verificación de origen |
| ADR-08 | Evaluar suscripción y servicios de implementación | No registrar ingresos sin clientes ni confundir ventas de miel de usuarios con ingresos del proyecto |
| ADR-09 | Proyectar adopción, tiempo administrativo y cobertura documental | Sin atribuir cosecha adicional ni reducción automática de merma |
| ADR-10 | Mantener datos regionales como contexto | No convertir padrón de productores en número de organizaciones compradoras |
| ADR-11 | Medir contribución a sostenibilidad con usuarios | Sin certificaciones ambientales ni beneficios cuantificados aún |
| ADR-12 | Solicitar $95,000 exclusivamente para equipamiento y servicios | Cotizaciones, inventario y elegibilidad determinan asignación final; sin pago a integrantes |
| ADR-13 | Preparar prototipo previo a presentación con recursos existentes | No depender de un apoyo todavía no recibido para mostrar el producto |
| ADR-14 | Verificar encuadre A frente a alternativa C | Conservar propósito; confirmar con reglas/Anexo 2B e instancia competente |
| ADR-15 | Prototipo en JavaScript nativo con módulos ES, sin framework ni empaquetador | La ventana de la convocatoria cerró el 13 nov 2026 y la presentación no admite dependencia de build; las 50 láminas de mockup ya están casadas con el CSS actual. La lógica queda en un puerto de persistencia para conectar la API Laravel/Sanctum (ADR-04) sin tocar la interfaz. Detalle en [arquitectura técnica](ARQUITECTURA-TECNICA.md) |
| ADR-16 | Asistente conversacional determinista en dos niveles, sin modelo de lenguaje generativo | Costo variable por uso, dependencia de red en el momento de mayor necesidad y tratamiento de datos personales de terceros que la documentación vigente no resuelve. El motor es una función pura, funciona sin conexión y se puede probar. Un nivel generativo se evaluaría aparte, con partida aprobada y con el marco de datos personales resuelto. Detalle en [asistente virtual](asistente_virtual.md) |
| ADR-17 | El asistente es núcleo puro en `src/assistant/` y llega a la interfaz por `window.CooperaLote.Assistant` | El núcleo no toca el DOM ni el almacenamiento, igual que `core/` y `domain/`. La interfaz clásica se conserva durante el piloto: la ventana de la convocatoria no admite dependencia de build y reescribir 25 pantallas competiría con el trabajo de servidor y sincronización |
| ADR-18 | Identidad por correo y contraseña, con sesión y recuperación | Coincide con la autenticación ya prevista (Sanctum) y no añade un servicio de pago por mensaje. Se descarta la verificación por mensaje y el canal externo: no hay partida para servicios de terceros y el costo recae en la persona usuaria |
| ADR-19 | No se trabaja con datos personales reales hasta que exista aviso de privacidad y responsable identificado | Condición previa a la puerta G3 del M5. El marco vigente exige responsable o encargado, finalidades, contratos, derechos y conservación. Aplica igual con correo y contraseña que con cualquier otro dato. Detalle en [riesgos y cumplimiento](riesgos_cumplimiento.md) |

### Detalle de las decisiones de esta revisión

| ID | Fecha | Evidencia | Alternativa considerada | Costo | Responsable | Condición de revisión |
|---|---|---|---|---|---|---|
| ADR-16 | 28 nov 2026 | El presupuesto no tiene partida para servicios de terceros y el costo de datos del teléfono lo paga la persona usuaria | Modelo de lenguaje generativo alojado | Cero en la etapa actual | Núcleo de producto | Con partida aprobada y marco de datos personales resuelto |
| ADR-17 | 28 nov 2026 | El prototipo funciona y sirve para la demostración; el servidor es el cuello de botella real | Reescribir la interfaz en Vue durante el piloto | Cero en la etapa actual | Núcleo de producto | Cuando exista la API y se planifique la fase de interfaz |
| ADR-18 | 28 nov 2026 | Sin partida para servicios de pago por mensaje | Verificación por mensaje o canal externo | Cero en la etapa actual | Núcleo de producto | Si la cobertura de correo resulta insuficiente en campo |
| ADR-19 | 28 nov 2026 | Marco vigente de datos personales: responsable o encargado, finalidades, contratos, derechos y conservación | Trabajar con datos reales sin aviso | Cero | Dirección del proyecto | Al publicarse el aviso de privacidad |

Cada cambio futuro registrará fecha, evidencia, alternativa, costo, responsable, autorización y condición de revisión. El monto máximo de apoyo no justifica por sí solo cada gasto.
