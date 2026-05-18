# Prompt para Stitch — Diseño UI Minimarket App

Diseña una interfaz de usuario completa para una app móvil de gestión de minimarket/tienda de abarrotes. La app usa navegación por Bottom Navigation con 5 tabs. El público objetivo son dueños de pequeñas tiendas en Latinoamérica. Idioma: español.

## ESTILO VISUAL GENERAL

- Diseño limpio, moderno, orientado a datos (dashboard/KPIs)
- Tarjetas (cards) con bordes redondeados y fondos sutiles
- Tipografía clara y jerárquica (números grandes para KPIs)
- Paleta de colores:
  - Primario: Azul #2563eb (botones principales, tabs activos, enlaces)
  - Éxito: Verde #16a34a (ganancias, confirmaciones, stock OK)
  - Peligro: Rojo #dc2626 (alertas, stock bajo, eliminar)
  - Advertencia: Ámbar #f59e0b (reposición, atención)
  - Fondo cards: #f8fafc (gris muy claro)
  - Bordes: #e5e7eb
  - Texto primario: #0f172a
  - Texto secundario: #6b7280
  - Texto muted: #9ca3af
- Status badges con fondo redondeado (pill shape)
- Chips de selección con forma de píldora
- Modales con overlay oscuro semitransparente y tarjeta blanca centrada
- Iconos emoji o Material Icons para cada sección

## BOTTOM NAVIGATION (5 TABS)

1. 🏠 Inicio — Dashboard principal
2. 💰 Vender — Punto de venta rápido
3. 📦 Inventario — Gestión de productos y stock
4. 🛒 Compras — Órdenes de compra a proveedores
5. ☰ Más — Menú de opciones adicionales

---

## PANTALLA 1: INICIO (Dashboard)

**Propósito:** Vista rápida del estado del negocio

**Elementos visuales:**
- Header con título "Dashboard" o "Resumen del día"
- Grid de KPI cards (2 columnas o lista vertical):
  - "Ventas hoy" → número grande
  - "Ingresos hoy" → monto en $
  - "Ganancia bruta hoy" → monto en verde
  - "Ingresos este mes" → monto en $
  - "Ganancia bruta este mes" → monto en verde
  - "Productos a reponer" → número en rojo/ámbar
  - "Valor inventario (costo)" → monto
  - "Valor inventario (venta)" → monto
- Sección "KPI Diario" — tabla/lista con filas:
  - Día | Ventas | Ingresos | Ganancia
- Accesos rápidos (botones o cards clickeables):
  - "Ver productos a reponer" → ícono ⚠️
  - "Ver alertas de precio" → ícono 💲

---

## PANTALLA 2: VENDER (Punto de Venta)

**Propósito:** Registrar ventas rápidamente con consumo FIFO

**Elementos visuales:**
- Barra de búsqueda "Buscar producto..." (input con ícono 🔍)
- Lista de resultados de búsqueda (scrollable, max height):
  - Cada fila: Nombre del producto (bold) + Stock + Precio
  - Productos sin stock: texto en rojo
- Sección "Carrito (N)" — header con contador
- Lista de items en carrito:
  - Cada fila: Nombre + subtotal | Botón (-) | Cantidad | Botón (+)
  - Item vacío: texto "Carrito vacío"
- Sección "Método de pago" — 3 chips seleccionables:
  - 💵 Efectivo | 💳 Tarjeta | 🏦 Transferencia
  - Chip activo: fondo azul, texto blanco
  - Chip inactivo: fondo blanco, borde gris
- Total grande y destacado: "Total: $XX.XX"
- Botón principal "Confirmar Venta" (verde, full-width)
  - Deshabilitado (gris) si carrito vacío
  - Muestra spinner durante procesamiento

---

## PANTALLA 3: INVENTARIO (Lista de Productos)

**Propósito:** Ver productos, stock, y crear nuevos

**Elementos visuales:**
- Botón principal "+ Nuevo producto" (verde, full-width)
- Barra de búsqueda "Buscar producto..."
- Fila de 3 botones de acceso rápido (horizontal):
  - ⚠️ Reponer (fondo amarillo) | 📋 Ajuste (fondo violeta) | 📦 Lotes (fondo azul)
- Lista de productos con estado de stock:
  - Cada fila: Nombre (bold) + Categoría (gris) + "Stock: N | Mín: N | $Precio"
  - Badge de estado a la derecha:
    - "REPONER" → fondo rojo claro, texto rojo
    - "OK" → fondo verde claro, texto verde
  - Tap en fila → navega a detalle del producto

**MODAL "Nuevo producto"** (overlay oscuro, tarjeta blanca):
- Campo: Nombre * (obligatorio)
- Campo: Descripción (opcional, multilinea)
- Selector de categoría: chips horizontales scrollables
- Campo: Precio de venta (decimal)
- Campo: Margen de ganancia % (decimal)
- Campo: Stock mínimo (decimal)
- Botones: Cancelar (gris) | Guardar (verde)

---

## PANTALLA 3b: DETALLE DE PRODUCTO

**Propósito:** Ver y editar info de un producto, ver lotes FIFO

**Elementos visuales:**
- Nombre del producto (título grande, bold)
- Descripción (gris)
- Card de información (fondo gris claro):
  - Precio de venta: $XX.XX
  - Stock actual: N
  - Stock mínimo: N (en rojo si stock <= mínimo)
- Card de margen (fondo verde claro):
  - Header "Margen de ganancia"
  - Modo vista: "Margen actual: X%" + botón "Editar"
  - Modo edición: Input nuevo margen + Input motivo + Guardar/Cancelar
- Card de stock mínimo (fondo amarillo claro):
  - Header "Stock mínimo"
  - Modo vista: "Mínimo: N" + botón "Editar"
  - Modo edición: Input nuevo mínimo + Guardar/Cancelar
- Sección "Lotes activos (FIFO)":
  - Lista de tarjetas de lote:
    - Primer lote (FIFO activo): fondo azul claro, borde izquierdo azul, etiqueta "Siguiente en vender"
    - Otros lotes: fondo gris claro, borde gris
    - Cada card: #Lote | Fecha compra | Proveedor | Original/Vendido/Restante | Costo/Venta | % vendido
    - Badge de estado: AGOTADO (rojo) | EN CURSO (verde) | LENTO (ámbar)
- Enlace "Ver historial de cambios de margen"

---

## PANTALLA 3c: LOTES DISPONIBLES

**Propósito:** Ver lotes FIFO por producto

**Elementos visuales:**
- Header "Seleccioná un producto"
- Barra de búsqueda + lista de productos (selector, max height)
  - Producto seleccionado: fondo azul
- Sección del producto seleccionado:
  - Nombre + botón "Ver detalle →"
  - Lista de lotes con cards detalladas:
    - Header: nombre del lote + badge de estado
    - Fecha compra, Proveedor
    - Cantidades: Original | Vendido | Restante
    - Precios: Costo | Venta | % vendido

---

## PANTALLA 3d: AJUSTE DE INVENTARIO

**Propósito:** Registrar ajustes de stock (entrada/salida)

**Elementos visuales:**
- Selector de producto: búsqueda + dropdown de resultados
- Card de producto seleccionado (fondo azul): nombre + stock actual
- Toggle de tipo de ajuste (2 botones lado a lado):
  - "+ Entrada" (verde activo) | "- Salida" (rojo activo)
- Input: Cantidad (teclado numérico)
- Input: Motivo (texto libre)
- Botón "Registrar Ajuste" (azul/índigo, full-width)
- Sección "Historial reciente":
  - Lista de ajustes: flecha ↑ verde / ↓ roja + producto + motivo + fecha + cantidad

---

## PANTALLA 3e: REPOSICIÓN

**Propósito:** Ver productos que necesitan reabastecimiento

**Elementos visuales:**
- Barra de búsqueda "Buscar producto o categoría..."
- Lista de productos que necesitan reposición:
  - Cada card: Nombre (bold) + Categoría (gris) + "Faltante: N" (rojo, bold)
  - Línea: "Stock actual: N | Mínimo: N" (gris)
  - Tap → navega a detalle del producto

---

## PANTALLA 4: COMPRAS (Historial)

**Propósito:** Ver historial de compras a proveedores

**Elementos visuales:**
- Botón "+ Nueva compra" (azul, full-width)
- Lista de compras:
  - Cada card: "Compra #N" (bold) | Fecha | Proveedor | Total (bold, grande)

---

## PANTALLA 4b: NUEVA COMPRA

**Propósito:** Registrar compra de productos a proveedor

**Elementos visuales:**
- Sección "Proveedor": chips horizontales scrollables
  - Chip seleccionado: azul | Inactivo: gris
  - Si no hay proveedores: card informativa
- Sección "Buscar producto": input de búsqueda
- Resultados de búsqueda: lista de productos (tap para agregar)
- Sección "Detalles de la compra":
  - Cards de líneas de compra:
    - Nombre del producto
    - Controles de cantidad: botón (-) | Input cantidad | botón (+)
    - Input: "Costo unitario" (decimal)
    - Subtotal: $XX.XX
- Input: "Nro. factura (opcional)"
- Input: "Observaciones (opcional)" (multilinea)
- Total destacado: "Total: $XX.XX"
- Botón "Registrar compra" (verde, full-width, spinner si cargando)

---

## PANTALLA 5: MÁS (Menú de opciones)

**Propósito:** Acceder a funciones adicionales

**Elementos visuales:**
- Título "Más opciones" (grande, bold)
- Lista de menú con cards:
  - 📊 Reportes
  - 💰 Márgenes de productos
  - 📦 Valor del inventario
  - 🏷️ Categorías
  - 🚚 Proveedores
  - 📈 Historial de márgenes
  - Cada card: ícono emoji + label + flecha →
  - Items deshabilitados: opacidad reducida, texto "Próximamente"

---

## PANTALLA 5a: CATEGORÍAS (CRUD)

- Botón "+ Nueva categoría" (azul)
- Lista de categorías:
  - Card: Nombre (bold) | Descripción (gris) | Estado "Activa/Inactiva"
  - Botones: "Editar" (azul claro) | "Eliminar" (rojo claro)
- Modal crear/editar: Nombre + Descripción + Cancelar/Guardar

---

## PANTALLA 5b: PROVEEDORES (CRUD)

- Botón "+ Nuevo proveedor" (azul)
- Lista de proveedores:
  - Card: Nombre (bold) | Contacto | Teléfono | Email | Dirección | Estado
  - Botones: "Editar" (azul claro) | "Eliminar" (rojo claro)
- Modal crear/editar: Nombre* + Contacto + Teléfono + Email + Dirección + Cancelar/Guardar

---

## PANTALLA 5c: HISTORIAL DE MÁRGENES

**Propósito:** Ver todos los cambios de margen de productos

**Elementos visuales:**
- Lista de cards de historial:
  - Header: Nombre producto (bold) | Fecha (gris)
  - Categoría (gris)
  - Fila comparativa: "Margen anterior: X%" → flecha → "Margen nuevo: Y%" (azul)
  - Fila comparativa: "Precio anterior: $X" → flecha → "Precio nuevo: $Y" (azul)
  - Diferencia de precio: "+$X.XX" (verde) o "-$X.XX" (rojo)
  - Motivo (gris, italic, condicional)

---

## PANTALLA 5d: MÁRGENES DE PRODUCTOS (con tabs)

**Tab bar horizontal con 4 tabs:** Márgenes | Más vendidos | Menos vendidos | Sin ventas

**Tab "Márgenes":**
- Cards por producto: Nombre + Categoría
  - Fila stats: Ventas | Unidades | Margen %
  - Fila stats: Ingresos | Costos | Ganancia (verde)

**Tab "Más vendidos":**
- Cards con badge de ranking (#1, #2... en círculo azul)
  - Nombre + Categoría
  - Stats: Unidades | Ingresos | Ganancia (verde)

**Tab "Menos vendidos":**
- Cards con badge ámbar
  - Nombre + Categoría
  - Stats: Vendidas | Stock actual

**Tab "Sin ventas":**
- Cards: Nombre + Categoría
  - Stats: Stock | Precio | Valor inventario

---

## PANTALLA 5e: VALOR DEL INVENTARIO (con tabs)

**Tab bar:** Valor inventario | Capital inmovilizado

**Barra resumen** (fondo azul claro, 3 columnas):
- Tab valor: Valor a costo | Valor a venta | Ganancia potencial
- Tab capital: Capital inmovilizado | Productos con stock

Cards por producto con stats detalladas

---

## PANTALLA 5f: REPORTES (con tabs)

**Tab bar horizontal scrollable con 8 tabs:**
Diario | Semanal | Mensual | Día | Hora | Categoría | Pago | Ganancia

Cada tab muestra cards con datos KPI:
- **Diario:** Día | Ventas | Ingresos | Ganancia
- **Semanal:** Semana | Ventas | Ingresos | Ganancia | Ticket promedio
- **Mensual:** Mes | Ventas | Ingresos | Ganancia | Efectivo | Tarjeta | Transferencia
- **Día:** Día de semana | Ventas | Ingresos | Ganancia | Ticket promedio
- **Hora:** Hora | Ventas | Ingresos | Ticket promedio
- **Categoría:** Categoría | Transacciones | Unidades | Margen % | Ingresos | Costos | Ganancia
- **Pago:** Método | Ventas | Total cobrado | Ticket promedio
- **Ganancia:** Venta # | Fecha | Método | Ingreso | Costo | Ganancia | Margen %

---

## PATRONES DE DISEÑO REQUERIDOS

1. **Loading:** Spinner centrado a pantalla completa
2. **Error:** Texto rojo con padding
3. **Empty state:** Texto gris centrado "No hay datos"
4. **Cards:** borderRadius 12, borde sutil, fondo #f8fafc
5. **Botones primarios:** full-width, borderRadius 12, padding generoso
6. **Chips:** forma píldora, scroll horizontal, activo=azul
7. **Modales:** overlay oscuro, tarjeta blanca centrada con borderRadius 16
8. **Tab bars:** pills horizontales, scrollable, activo=azul
9. **Filas de stats:** 3 columnas, label pequeño gris + valor bold
10. **Badges de estado:** fondo redondeado, color según estado
11. **Flechas comparativas (→)** entre valores antes/después
12. **Iconos emoji** para secciones del menú Más

---

## ENTREGABLES ESPERADOS

1. Diseño del Bottom Navigation con los 5 tabs
2. Pantalla de Inicio (Dashboard) con KPIs
3. Pantalla de Vender (POS) con carrito
4. Pantalla de Inventario con lista de productos
5. Pantalla de Detalle de Producto
6. Pantalla de Nueva Compra
7. Pantalla de Más (menú)
8. Pantalla de Reportes con tabs
9. Pantalla de Márgenes con tabs
10. Pantalla de Categorías (CRUD con modal)
11. Pantalla de Historial de Márgenes
12. Pantalla de Valor del Inventario

Diseña para Android (material design influence aceptable). Prioriza legibilidad de datos numéricos y facilidad de uso para usuarios que necesitan operar rápido en un entorno de tienda.
