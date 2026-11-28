# CooperaLote · Guía de la Plantilla Modular de Frontend

Este documento detalla la estructura desacoplada del frontend de **CooperaLote**, diseñada para servir como plantilla base limpia, escalable y mantenible para el equipo de desarrollo.

---

## 1. Estructura de Módulos (`/js`)

El código que anteriormente se concentraba en un archivo monolítico de 4,700 líneas ha sido separado en **11 módulos especializados** con responsabilidades únicas:

```
js/
├── constants.js          # Iconografía SVG, roles (ROLE_NAV), menús laterales y mockups
├── store.js              # Almacén central (LocalStorage), esquema v5 y mutaciones reactivas
├── ui.js                 # Modales in-app, notificaciones toast, steppers táctiles y cajones
├── operations.js         # Transacciones operativas (cosecha, entrega, báscula, sincronización)
├── screens/              # Renderers de vistas agrupados por dominio de negocio
│   ├── auth.js           # A01 (Login split) y A02 (Selector de Espacios)
│   ├── productor.js      # P01 (Resumen), P02 (Cosecha), P03 (Entregas), P04 (Comprobantes)
│   ├── acopio.js         # O01 (Resumen), O02 (Padrón), O03 (Báscula), O04 (Lote), O05 (Kardex), O06 (Evidencias)
│   ├── comercial.js      # V01 (Resumen), V02 (Clientes), V03 (Pedidos), V04 (Nuevo Pedido), V05 (Despacho), V06 (Cobros)
│   ├── trazabilidad.js   # C01a (QR Lote), C01b (Frasco Público), C02 (Offline), C03a (Reportes), C03b (Bitácora)
│   └── gestion.js        # G01 (Equipo y Permisos), G02 (Parámetros del Sistema)
└── app.js                # Router principal, controlador de estado global (appState) e inicialización
```

---

## 2. Patrón de Namespace Unificado (`window.CooperaLote`)

Todos los módulos se cargan como funciones autoejecutables (**IIFE**) que enriquecen un objeto de espacio de nombres compartido: `window.CooperaLote`.

- **Cero colisiones globales:** No contamina el ámbito de `window` con variables dispersas.
- **Compatibilidad directa:** Los atributos HTML como `onclick="window.CooperaLote.navigateTo('P02');"` funcionan instantáneamente sin necesidad de frameworks pesados ni transpiladores.
- **Independencia de entorno:** Funciona tanto en servidores locales PHP/XAMPP (`http://localhost:8000/`) como en navegadores directos sin bloqueos CORS de módulos ES.

---

## 3. Guía Rápida para Desarrolladores

### ¿Cómo agregar una nueva pantalla? (3 pasos)

1. **Registrar la ruta y metadatos en `js/constants.js`:**
   Agrega el ID de la pantalla en `ROLE_NAV` y `ROLE_SIDEBAR_GROUPS` dentro del rol correspondiente:
   ```javascript
   { id: 'P05', title: 'Mis Apiarios', icon: ICONS.mapPin, desc: 'Ubicación geográfica de colmenas' }
   ```

2. **Crear la función de renderizado en `js/screens/<dominio>.js`:**
   ```javascript
   CooperaLote.SCREEN_RENDERERS['P05'] = function (variant) {
     const store = getStore();
     return `
       <div>
         <h2>Directorio de Apiarios</h2>
         <!-- Tu contenido HTML aquí -->
       </div>
     `;
   };
   ```

3. **Navegar a la pantalla:**
   ```javascript
   window.CooperaLote.navigateTo('P05');
   ```

---

### ¿Cómo registrar una nueva operación o transacción?

En `js/operations.js`:
```javascript
function registrarTratamientoSanitario(apiarioId, tratamiento) {
  const store = getStore();
  // Mutar el store
  saveStore(store);
  showToast('Tratamiento registrado en la bitácora');
  renderCurrentScreen();
}

CooperaLote.registrarTratamientoSanitario = registrarTratamientoSanitario;
```

---

### ¿Cómo abrir un nuevo modal ceremonial in-app?

En `js/ui.js`:
```javascript
function openCustomModal() {
  openModal({
    title: 'Título del Proceso',
    subtitle: 'Explicación del trámite cooperativo',
    contentHtml: `<p>Contenido del formulario...</p>`,
    primaryBtnText: 'Confirmar acción',
    onPrimary: () => {
      // lógica
      closeModal();
    }
  });
}
```

---

## 4. Orden de Carga en `index.html`

El orden en el que se importan los scripts respeta las dependencias naturales:
1. `constants.js` (Iconos, roles y configuración)
2. `store.js` (Persistencia y funciones de estado)
3. `ui.js` (Componentes visuales, modales y widgets)
4. `operations.js` (Lógica de negocio y transacciones)
5. `screens/*.js` (Registro de todas las vistas de la app)
6. `app.js` (Orquestador principal y arranque de ciclo de vida)
