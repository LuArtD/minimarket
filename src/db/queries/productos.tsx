import { executeSql, fetchAll, fetchOne } from "@/db/database";
import { HistorialMargen } from "@/models/HistorialMargen";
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
