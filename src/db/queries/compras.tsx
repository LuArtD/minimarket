import { executeSql, fetchAll, fetchOne } from "@/db/database";
import { Compra, NuevoCompra } from "@/models/Compra";
import { CompraDetalle, NuevoCompraDetalle } from "@/models/CompraDetalle";

export async function getAllCompras(): Promise<Compra[]> {
  try {
    return await fetchAll<Compra>(`SELECT * FROM compras ORDER BY fecha DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar las compras: ${error}`);
  }
}

export async function getCompraById(id: number): Promise<Compra | null> {
  try {
    return await fetchOne<Compra>(`SELECT * FROM compras WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`Error buscando la compra ${id}: ${error}`);
  }
}

export async function createCompra(data: NuevoCompra): Promise<number> {
  try {
    const result = await executeSql(
      `INSERT INTO compras (proveedor_id, fecha, nro_factura, observaciones) VALUES (?, ?, ?, ?);`,
      [data.proveedor_id, data.fecha ?? new Date().toISOString(), data.nro_factura ?? null, data.observaciones ?? null]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo crear la compra: ${error}`);
  }
}

export async function addCompraDetalle(data: NuevoCompraDetalle): Promise<number> {
  try {
    const result = await executeSql(
      `INSERT INTO compra_detalles (compra_id, producto_id, cantidad, cantidad_restante, precio_costo) VALUES (?, ?, ?, ?, ?);`,
      [data.compra_id, data.producto_id, data.cantidad, data.cantidad, data.precio_costo]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo crear el detalle de compra: ${error}`);
  }
}

export async function createCompraConDetalles(
  header: NuevoCompra,
  detalles: NuevoCompraDetalle[]
): Promise<number> {
  const compraId = await createCompra(header);
  try {
    for (const detalle of detalles) {
      await addCompraDetalle({ ...detalle, compra_id: compraId });
    }
    return compraId;
  } catch (error) {
    await executeSql(`DELETE FROM compras WHERE id = ?;`, [compraId]);
    throw new Error(`No se pudo completar la compra con detalles: ${error}`);
  }
}

export async function getCompraDetalles(compraId: number): Promise<CompraDetalle[]> {
  try {
    return await fetchAll<CompraDetalle>(`SELECT * FROM compra_detalles WHERE compra_id = ? ORDER BY id ASC;`, [compraId]);
  } catch (error) {
    throw new Error(`No se pudieron cargar los detalles de compra ${compraId}: ${error}`);
  }
}
