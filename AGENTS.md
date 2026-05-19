# Minimarket App — Copilot Instructions

## Expo
Read versioned docs before ANY code: https://docs.expo.dev/versions/v55.0.0/

## Your Role
Build ALL logic. Developer handles UI only.
- Models, ViewModels, Services, DB layer, Zustand stores → YOU
- Screens, components, styling → Developer

## Stack
- React Native + Expo SDK 55
- Expo Router v4 (file-based routing) → https://docs.expo.dev/router/introduction/
- expo-sqlite (native, no ORM) → https://docs.expo.dev/versions/v55.0.0/sdk/sqlite/
- Zustand (state management) → https://zustand.docs.pmnd.rs/getting-started/introduction
- MVVM pattern (strict)

## File Extension Rules (STRICT — no exceptions)
- `.tsx` → SOLO interfaz gráfica: screens, layouts, componentes UI, theme (cualquier archivo con JSX/React components)
- `.ts`  → SOLO lógica pura: models (interfaces), viewmodels (Zustand stores), services, queries, database (NUNCA usar JSX)

Regla de oro: si el archivo exporta un componente React o contiene JSX → `.tsx`. Si solo exporta tipos, funciones, clases o stores → `.ts`.

## Project Structure
```
app/                          # Expo Router — file = route
├── _layout.tsx               # Root layout: DB init + tab navigator
├── index.tsx                 # Redirect → /dashboard
├── (tabs)/
│   ├── _layout.tsx           # Bottom tab navigator
│   ├── dashboard.tsx         # 🏠 Dashboard
│   ├── nueva-venta.tsx       # 💰 Nueva Venta
│   ├── inventario/
│   │   ├── _layout.tsx       # Stack navigator
│   │   ├── index.tsx         # ProductosScreen
│   │   ├── [id].tsx          # ProductoDetailScreen
│   │   ├── lotes.tsx         # LotesScreen
│   │   ├── ajuste.tsx        # AjusteInventarioScreen
│   │   └── reposicion.tsx    # ReposicionScreen
│   ├── compras/
│   │   ├── _layout.tsx       # Stack navigator
│   │   ├── index.tsx         # ComprasScreen (history)
│   │   └── nueva.tsx         # NuevaCompraScreen
│   └── mas/
│       ├── _layout.tsx       # Stack navigator
│       ├── index.tsx         # Más menu
│       ├── reportes.tsx      # ReportesScreen
│       ├── margenes.tsx      # MargenProductosScreen
│       ├── inventario-valor.tsx # InventarioValorScreen
│       ├── categorias.tsx    # CategoriasScreen
│       ├── proveedores.tsx   # ProveedoresScreen
│       └── historial-margenes.tsx # HistorialMargenesScreen
src/
├── db/
│   ├── database.ts           # DB init, singleton, run SQL on first launch
│   └── queries/
│       ├── productos.ts
│       ├── compras.ts
│       ├── ventas.ts
│       ├── categorias.ts
│       ├── proveedores.ts
│       └── ajustes.ts
├── models/
│   ├── Producto.ts
│   ├── Compra.ts
│   ├── Venta.ts
│   ├── Categoria.ts
│   ├── Proveedor.ts
│   └── Ajuste.ts
├── viewmodels/
│   ├── useProductosVM.ts
│   ├── useComprasVM.ts
│   ├── useVentasVM.ts
│   ├── useCategoriasVM.ts
│   ├── useProveedoresVM.ts
│   ├── useAjustesVM.ts
│   └── useDashboardVM.ts
└── services/
    └── FifoService.ts
```

## DB Init (CRITICAL)
- `src/db/database.ts` must open DB and execute `docs/minimarket.sql` on first launch
- Use `IF NOT EXISTS` — safe to call on every app start
- Export a singleton `db` instance used by all queries
- Set `PRAGMA foreign_keys = ON` on every connection open
- Init must complete before any screen renders → do it in `app/_layout.tsx`

## DB Schema & Business Rules
→ See `docs/db-schema.md` (full rules, table contracts, trigger behavior)
→ See `docs/minimarket.sql` (complete SQL: run once on first app launch)

## MVVM Rules
- Models: plain TypeScript interfaces, no logic
- ViewModels: Zustand stores with `state | actions | computed`
- Services: stateless functions, no direct Zustand access
- Queries: async functions returning typed models, all errors thrown

## Database Rules (CRITICAL)
1. Init DB on app start → run `docs/minimarket.sql` once via `IF NOT EXISTS`
2. NEVER calculate stock manually → triggers handle it automatically
3. NEVER skip `foreign_keys = ON` pragma on every connection
4. FIFO sales: always consume oldest lote first (see FifoService)
5. NEVER insert `precio_venta_lote` manually → trigger T1 calculates it
6. NEVER insert `subtotal`/`costo_subtotal` → GENERATED columns
7. Changing `margen_ganancia_pct` → trigger T5 recalculates all active lotes + logs to `historial_margenes`

## Zustand Store Shape
```ts
interface ProductosState {
  items: Producto[]
  loading: boolean
  error: string | null
  fetchAll: () => Promise<void>
  create: (data: NuevoProducto) => Promise<void>
  updateMargen: (id: number, pct: number, motivo?: string) => Promise<void>
}
```

## FIFO Sale Flow (FifoService)
```
1. INSERT INTO ventas → get venta_id
2. For each product:
   a. SELECT from v_lotes_disponibles WHERE producto_id = ? ORDER BY fecha_compra ASC
   b. Consume lotes oldest-first until quantity fulfilled
   c. For each lote used → INSERT INTO venta_detalles
      (venta_id, producto_id, lote_id, cantidad, precio_venta, precio_costo)
3. Triggers handle: stock decrement, lote cantidad_restante, venta totals
```

## Screen → Route → ViewModel
| Screen | Route | ViewModel(s) |
|--------|-------|-------------|
| Dashboard | `/(tabs)/dashboard` | useDashboardVM |
| Nueva Venta | `/(tabs)/nueva-venta` | useVentasVM + FifoService |
| Productos | `/(tabs)/inventario` | useProductosVM |
| Producto Detail | `/(tabs)/inventario/[id]` | useProductosVM |
| Lotes | `/(tabs)/inventario/lotes` | useComprasVM |
| Ajuste Inventario | `/(tabs)/inventario/ajuste` | useAjustesVM |
| Reposicion | `/(tabs)/inventario/reposicion` | useProductosVM |
| Compras | `/(tabs)/compras` | useComprasVM |
| Nueva Compra | `/(tabs)/compras/nueva` | useComprasVM |
| Reportes | `/(tabs)/mas/reportes` | useDashboardVM |
| Margenes | `/(tabs)/mas/margenes` | useProductosVM |
| Inventario Valor | `/(tabs)/mas/inventario-valor` | useProductosVM |
| Categorias | `/(tabs)/mas/categorias` | useCategoriasVM |
| Proveedores | `/(tabs)/mas/proveedores` | useProveedoresVM |
| Historial Margenes | `/(tabs)/mas/historial-margenes` | useProductosVM |

## Key Views (use these for reads, never raw joins)
| View | Route |
|------|-------|
| `v_dashboard` | dashboard |
| `v_kpi_diario` / `v_kpi_semanal` / `v_kpi_mensual` | mas/reportes |
| `v_kpi_dia_semana` / `v_kpi_hora_pico` | mas/reportes |
| `v_stock_alertas` | inventario/index |
| `v_reposicion` | inventario/reposicion |
| `v_alertas_precio` | dashboard + inventario/[id] |
| `v_lotes_disponibles` | FifoService + inventario/lotes |
| `v_eficiencia_lotes` | inventario/lotes |
| `v_kpi_margen_producto` | mas/margenes |
| `v_kpi_por_categoria` / `v_kpi_metodo_pago` | mas/reportes |
| `v_kpi_por_proveedor` | mas/proveedores |
| `v_historial_margenes` | mas/historial-margenes |
| `v_capital_inmovilizado` / `v_valor_inventario` | mas/inventario-valor |
| `v_top10_mas_vendidos` / `v_top10_menos_vendidos` / `v_productos_sin_ventas` | mas/margenes |
| `v_evolucion_costos` | inventario/[id] |
| `v_ajustes_historial` | inventario/ajuste |
| `v_ganancia_por_venta` | mas/reportes |

## Metodos de Pago
Enum: `'efectivo' | 'tarjeta' | 'transferencia'`

## Error Handling
- All DB operations: try/catch, surface via `error` field in store
- Stock insuficiente: validate against `v_lotes_disponibles` BEFORE inserting sale
- Cantidad_restante can never go below 0: validate in FifoService before INSERT