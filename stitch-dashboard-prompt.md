# Prompt para Stitch — Dashboard Minimarket

Crea una interfaz de usuario completa y moderna para el Dashboard de una aplicación móvil de gestión de Minimarket (POS e Inventario). El objetivo es proporcionar una visión 360° del negocio, combinando métricas operativas diarias con análisis estadísticos y económicos profundos. La interfaz debe sentirse como una herramienta profesional de negocios: limpia, densa en datos pero organizada, con jerarquía visual clara.

## SISTEMA DE DISEÑO (Tokens)
- Color Primario: #004ac6 (Azul profundo - acciones principales).
- Color Secundario: #006e2d (Verde - ganancias/éxito).
- Color Peligro: #dc2626 (Rojo - alertas/pérdidas).
- Color Advertencia: #f59e0b (Amarillo - precaución).
- Fondo: #faf8ff | Superficie/Tarjetas: #ffffff.
- Tipografía: Inter o similar. Títulos: 24px Bold, Cuerpo: 16px, Etiquetas: 12px Medium.
- Bordes: 12px tarjetas, 16px contenedores grandes, 8px botones.
- Sombras: Sutiles para elevación de tarjetas.

## FUNCIONALIDAD Y DATOS A MOSTRAR
La aplicación debe ser capaz de visualizar toda la siguiente información estadística y económica. Organiza estos datos en secciones lógicas dentro del dashboard y sus sub-pantallas:

### 1. RESUMEN EJECUTIVO (KPIs en tiempo real)
- **Indicadores del Día:** Ventas hoy, Ingresos hoy, Ganancia Bruta hoy, Ticket Promedio.
- **Indicadores del Mes:** Ingresos acumulados, Ganancia Bruta mensual.
- **Estado del Inventario:** Valor total del inventario (a costo y a precio de venta), Capital inmovilizado (dinero estancado en stock), Productos a reponer (alerta de stock bajo).

### 2. TENDENCIAS Y COMPORTAMIENTO (Análisis Temporal)
- **Evolución de Ventas:** Gráficos de línea/barras mostrando Ingresos, Costos y Ganancia Bruta por Día, Semana y Mes.
- **Patrones de Compra:**
  - Día de la semana más rentable (Ingresos y Ganancia por Lunes, Martes, etc.).
  - Hora Pico (Horario con mayor volumen de ventas e ingresos).
- **Métodos de Pago:** Distribución de ingresos por Efectivo, Tarjeta y Transferencia, incluyendo ticket promedio por método.

### 3. RENTABILIDAD PROFUNDA
- **Por Producto:** Unidades vendidas, Ingresos totales, Costos, Ganancia Bruta y Margen % real por artículo.
- **Por Categoría:** Transacciones, volumen de ventas, rentabilidad y margen por categoría.
- **Rankings:**
  - Top 10 productos más vendidos (por unidades y ganancia).
  - Top 10 productos menos vendidos (baja rotación).
  - Productos "Zombies" (Sin ventas nunca, mostrando valor de inventario retenido).

### 4. GESTIÓN DE INVENTARIO Y COMPRAS
- **Eficiencia de Lotes:** Porcentaje vendido por lote de compra (Estado: Agotado, En Curso, Lento).
- **Proveedores:** Total comprado por proveedor, frecuencia de compra y ticket promedio de compra.
- **Evolución de Costos:** Histórico de variación de precios de costo por producto (detección de inflación).
- **Valoración:** Desglose del valor del inventario y ganancia potencial por producto/categoría.

### 5. ALERTAS Y CONTROL DE PÉRDIDAS
- **Alertas de Stock:** Lista de productos bajo el mínimo con cantidad faltante sugerida.
- **Alertas de Precio:** Productos cuyo precio de venta no coincide con el costo + margen configurado (diferencia a corregir).
- **Mermas y Pérdidas:** Resumen de ajustes de inventario negativos (robo, daño, vencimiento) agrupados por motivo y valor estimado.

### 6. AUDITORÍA Y TRAZABILIDAD
- **Historial de Márgenes:** Registro de cambios de margen de ganancia (antes/después, motivo, fecha).
- **Historial de Ajustes:** Movimientos manuales de stock con stock antes/después y motivo.

## REQUISITOS DE INTERFAZ
- **Navegación:** Usa bottom tabs. Deja que la IA decida la mejor organización, pero sugiere al menos: Inicio (Resumen), Ventas/POS, Inventario, Compras, y Reportes/Análisis.
- **Interacción:**
  - Búsqueda global en listas.
  - Pull-to-refresh para actualizar datos.
  - Estados de carga (skeletons) y estados vacíos amigables.
  - Badges de estado (Activo, Bajo Stock, Agotado, Rentable, etc.).
  - Formato de moneda ($X,XXX.XX) y porcentajes claros.
- **Visualización:** Prioriza gráficos claros para tendencias y rankings. Usa tarjetas para KPIs numéricos. Usa listas detalladas para rankings y auditoría.

Genera todas las pantallas necesarias para soportar esta visualización de datos, asegurando que el usuario pueda navegar desde un KPI general hasta el detalle específico que lo compone.
