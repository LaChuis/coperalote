# Guía de Recorrido y Plan de Acción (Fiel a la Documentación Oficial v2)

Este documento se apega estrictamente a las especificaciones aprobadas en `mockups/sistema.md`, `mockups/cobertura-v2.md`, `docs/prototipo.md`, `docs/arquitectura.md`, `docs/decisiones.md`, `docs/tecnologias.md` y `README.md`.

---

## 1. Correcciones aplicadas conforme a la documentación oficial

| Regla de la Documentación Oficial | Qué se corrigió en el código |
|---|---|
| **`A01 · Acceso y recuperación`** (`sistema.md §6`) | Formulario único con *Correo electrónico, Contraseña, Mostrar, Entrar y Recuperar acceso*, con el mensaje oficial *"Organiza tu producción, entregas y ventas"*. Sin formularios inventados de número de colmenas en `A01`. |
| **`A02 · Elegir o iniciar espacio`** (`sistema.md §2 y §6`) | Implementa el estado de **Primer ingreso / Espacio sin vincular** (*"Aún no tienes un espacio vinculado"*): pregunta qué necesita hacer (*1. Registrar producción propia, 2. Gestionar recepciones, 3. Gestionar ventas*) y permite **`+ Crear espacio independiente`** (sin obligar a inventar una cooperativa) o **`Revisar invitación`**. |
| **Alta en padrón ≠ Acceso al sistema** (`sistema.md §2 y §6 O02`) | En `O02 (Productores)`, registrar a un productor en el padrón lo deja con estado *"Sólo en padrón (Sin acceso)"*. **"Vincular acceso"** es una acción separada que muestra persona, espacio y alcance antes de confirmar. |
| **Sin certificaciones ni equipos inventados** (`sistema.md §3 y §6`, `README.md §3.5`) | Se eliminaron referencias inventadas a *"Báscula Torrey 500kg"*, *"Norma EU ≤ 19.0%"*, *"HMF"*, *"Pureza C4"*, *"Libre de pesticidas"* y *"SHA-256"*. En `O06` se aclara que *"Revisado no significa certificación"*. |
| **Privacidad estricta en Consulta Pública QR (`C01b`)** (`sistema.md §6 C01`, `README.md §7.3.H`) | `C01b` no expone nombres personales de productores, documentos ni cantidades internas. Muestra únicamente *Producto (`Miel de abeja`), Lote (`LOT-0001`), Organización, Procedencia general (`Othón P. Blanco`) y Fecha*, aclarando: *"Información declarada por la organización; no constituye certificación"*. |
| **Arquitectura y alcance del prototipo** (`docs/prototipo.md`, `docs/tecnologias.md`) | Se eliminaron los archivos PHP/MySQL ajenos al stack aprobado (**Laravel + Vue + Tailwind CSS + PostgreSQL + Sanctum + PWA/IndexedDB**). |

---

## 2. Guía paso a paso para ejecutar el recorrido desde cero (Primer ingreso)

1. **Entrar en modo Primer Ingreso (`A01` → `A02 Primera vez`)**:
   - En `A01`, ingresa tu correo electrónico, selecciona **"Primer ingreso · Iniciar sin espacio vinculado (Desde 0.00 kg)"** y presiona **`Entrar`** (o en `A02` presiona **`Probar 1ª vez (Sin espacio)`**).
2. **Orientación inicial y Creación de Espacio (`A02`)**:
   - En la vista *"Aún no tienes un espacio vinculado"*, selecciona tu orientación en **¿Qué necesitas hacer?** y presiona **`+ Crear espacio independiente`** indicando tu nombre y municipio de procedencia (*Othón P. Blanco, Bacalar, Felipe Carrillo Puerto o José María Morelos*).
3. **Registrar primera producción (`P01` → `P02`)**:
   - En `P01` (*"Todavía no registras producción"*), presiona **`+ Registrar producción`**.
   - En `P02`, captura **`100.00 kg`** de **`Miel de abeja`** con procedencia **`Othón P. Blanco`** y confirma (**`PROD-0001`**).
4. **Vincular organización y preparar entrega (`A02` → `P03`)**:
   - En `A02`, presiona **`Revisar invitación`** (`INV-MAYAB-2026`) para vincular la organización receptora.
   - En `P03`, envía una entrega de **`100.00 kg`** (**`ENT-0001`**, estado **`Enviada`**).
5. **Confirmar recepción en la organización (`O03` → `O04`)**:
   - En el espacio de la organización, entra a **`O03 (Entregas)`**, revisa **`ENT-0001`** en la pestaña *Por recibir* y confirma la recepción de `100.00 kg` (o prueba `98.00 kg` con motivo de diferencia). Revisa la genealogía del lote **`LOT-0001`** en `O04`.
6. **Recorrido comercial (`V02` → `V04` → `V05` → `V06`)**:
   - Crea el pedido **`PED-0001`** en `V04` (`40` unidades de `500 g` a `$90.00 MXN` = `20.00 kg` / `$3,600.00 MXN`), confirma su salida única **`SAL-0001`** en `V05` (saldo en inventario `O05`: `80.00 kg`) y registra un cobro parcial de `$1,800.00 MXN` en `V06`.
7. **Consulta pública QR (`C01a` → `C01b`) y Reportes (`C03a` / `C03b`)**:
   - Verifica en `C01b` la consulta pública mínima del lote `LOT-0001` sin datos personales de productores y revisa el balance e historial en `C03a` / `C03b`.
