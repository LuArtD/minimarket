import { executeSql, fetchAll, fetchOne } from "@/db/database";
import { HistorialMargen, HistorialMargenView } from "@/models/HistorialMargen";
import { LoteDisponible } from "@/models/LoteDisponible";
import { ActualizarMargen, NuevoProducto, Producto } from "@/models/Producto";

export async function getAllProductos(): Promise<Producto[]> {
  try {
    return await fetchAll<Producto>(`SELECT * FROM productos ORDER BY nombre ASC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los productos: ${error}`);
  }
}

export async function getProductoById(id: number): Promise<Producto | null> {
  try {
    return await fetchOne<Producto>(`SELECT * FROM productos WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`Error buscando el producto ${id}: ${error}`);
  }
}

export async function createProducto(data: NuevoProducto): Promise<number> {
  try {
    const result = await executeSql(
      `INSERT INTO productos (nombre, descripcion, categoria_id, precio_venta, margen_ganancia_pct, stock_minimo, activo) VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        data.nombre,
        data.descripcion ?? null,
        data.categoria_id,
        data.precio_venta ?? 0,
        data.margen_ganancia_pct ?? 0,
        data.stock_minimo ?? 0,
        data.activo ?? 1,
      ]
    );
        return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo crear el producto: ${error}`);
  }
}

export async function updateProducto(id: number, data: Partial<NuevoProducto>): Promise<void> {
  try {
    await executeSql(
      `UPDATE productos SET nombre = COALESCE(?, nombre), descripcion = COALESCE(?, descripcion), categoria_id = COALESCE(?, categoria_id), precio_venta = COALESCE(?, precio_venta), margen_ganancia_pct = COALESCE(?, margen_ganancia_pct), stock_minimo = COALESCE(?, stock_minimo), activo = COALESCE(?, activo) WHERE id = ?;`,
      [
        data.nombre ?? null,
        data.descripcion ?? null,
        data.categoria_id ?? null,
        data.precio_venta ?? null,
        data.margen_ganancia_pct ?? null,
        data.stock_minimo ?? null,
        data.activo ?? null,
        id,
      ]
    );
  } catch (error) {
    throw new Error(`No se pudo actualizar el producto ${id}: ${error}`);
  }
}

export async function updateMargen(data: ActualizarMargen): Promise<void> {
  try {
    await executeSql(
      `UPDATE productos SET margen_ganancia_pct = ? WHERE id = ?;`,
      [data.margen_ganancia_pct, data.id]
    );

    if (data.motivo) {
      await executeSql(
        `UPDATE historial_margenes SET motivo = ? WHERE producto_id = ? AND fecha = (SELECT MAX(fecha) FROM historial_margenes WHERE producto_id = ?);`,
        [data.motivo, data.id, data.id]
      );
    }
  } catch (error) {
    throw new Error(`No se pudo actualizar el margen del producto ${data.id}: ${error}`);
  }
}

export async function getStockAlertas(): Promise<Producto[]> {
  try {
    return await fetchAll<Producto>(`SELECT * FROM v_stock_alertas ORDER BY estado_stock DESC, producto ASC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar las alertas de stock: ${error}`);
  }
}

export async function getReposition(): Promise<Producto[]> {
  try {
    return await fetchAll<Producto>(`SELECT * FROM v_reposicion ORDER BY faltante DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los productos para reposición: ${error}`);
  }
}

export async function getLotesDisponibles(productoId: number): Promise<LoteDisponible[]> {
  try {
    return await fetchAll<LoteDisponible>(`SELECT * FROM v_lotes_disponibles WHERE producto_id = ? ORDER BY fecha_compra ASC, lote_id ASC;`, [productoId]);
  } catch (error) {
    throw new Error(`No se pudieron cargar los lotes disponibles del producto ${productoId}: ${error}`);
  }
}

export async function getHistoricoMargen(productoId: number): Promise<HistorialMargen[]> {
  try {
    return await fetchAll<HistorialMargen>(`SELECT * FROM v_historial_margenes WHERE producto_id = ? ORDER BY fecha DESC;`, [productoId]);
  } catch (error) {
    throw new Error(`No se pudo cargar el historial de margen para producto ${productoId}: ${error}`);
  }
}

export async function getAllHistorialMargenes(): Promise<HistorialMargenView[]> {
  try {
    return await fetchAll<HistorialMargenView>(`SELECT * FROM v_historial_margenes ORDER BY fecha DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el historial de márgenes: ${error}`);
  }
}

export interface KpiMargenProducto {
  producto_id: number;
  producto: string;
  categoria: string;
  num_ventas: number;
  unidades_vendidas: number;
  ingresos_total: number;
  costo_total: number;
  ganancia_bruta: number;
  margen_pct: number;
}

export async function getKpiMargenProducto(): Promise<KpiMargenProducto[]> {
  try {
    return await fetchAll<KpiMargenProducto>(`SELECT * FROM v_kpi_margen_producto ORDER BY ganancia_bruta DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el KPI de márgenes: ${error}`);
  }
}

export interface TopProducto {
  producto: string;
  categoria: string;
  unidades_vendidas: number;
  ingresos: number;
  costos: number;
  ganancia_bruta: number;
}

export async function getTop10MasVendidos(): Promise<TopProducto[]> {
  try {
    return await fetchAll<TopProducto>(`SELECT * FROM v_top10_mas_vendidos;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el top de más vendidos: ${error}`);
  }
}

export interface ProductoSinVentas {
  producto: string;
  categoria: string;
  stock_actual: number;
  precio_venta: number;
  valor_inventario: number;
}

export async function getTop10MenosVendidos(): Promise<{
  producto: string;
  categoria: string;
  unidades_vendidas: number;
  stock_actual: number;
}[]> {
  try {
    return await fetchAll<{
      producto: string;
      categoria: string;
      unidades_vendidas: number;
      stock_actual: number;
    }>(`SELECT * FROM v_top10_menos_vendidos;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el top de menos vendidos: ${error}`);
  }
}

export async function getProductosSinVentas(): Promise<ProductoSinVentas[]> {
  try {
    return await fetchAll<ProductoSinVentas>(`SELECT * FROM v_productos_sin_ventas;`);
  } catch (error) {
    throw new Error(`No se pudo cargar productos sin ventas: ${error}`);
  }
}

export interface ValorInventarioItem {
  producto: string;
  categoria: string;
  stock_actual: number;
  costo_promedio: number;
  precio_venta: number;
  valor_a_costo: number;
  valor_a_venta: number;
  ganancia_potencial: number;
}

export async function getValorInventario(): Promise<ValorInventarioItem[]> {
  try {
    return await fetchAll<ValorInventarioItem>(`SELECT * FROM v_valor_inventario ORDER BY valor_a_costo DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el valor del inventario: ${error}`);
  }
}

export interface CapitalInmovilizado {
  producto: string;
  categoria: string;
  lotes_activos: number;
  unidades_sin_vender: number;
  capital_inmovilizado: number;
  valor_potencial_venta: number;
}

export async function getCapitalInmovilizado(): Promise<CapitalInmovilizado[]> {
  try {
    return await fetchAll<CapitalInmovilizado>(`SELECT * FROM v_capital_inmovilizado ORDER BY capital_inmovilizado DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el capital inmovilizado: ${error}`);
  }
}
