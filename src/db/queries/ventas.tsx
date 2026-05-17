import { executeSql, fetchAll, fetchOne } from "@/db/database";
import { NuevaVenta, Venta } from "@/models/Venta";
import { NuevaVentaDetalle, VentaDetalle } from "@/models/VentaDetalle";

export async function getAllVentas(): Promise<Venta[]> {
  try {
    return await fetchAll<Venta>(`SELECT * FROM ventas ORDER BY fecha DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar las ventas: ${error}`);
  }
}

export async function getVentaById(id: number): Promise<Venta | null> {
  try {
    return await fetchOne<Venta>(`SELECT * FROM ventas WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`Error buscando la venta ${id}: ${error}`);
  }
}

export async function createVenta(data: NuevaVenta): Promise<number> {
  try {
    const result = await executeSql(
      `INSERT INTO ventas (fecha, metodo_pago, observaciones) VALUES (?, ?, ?);`,
      [data.fecha ?? new Date().toISOString(), data.metodo_pago, data.observaciones ?? null]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo crear la venta: ${error}`);
  }
}

export async function addVentaDetalle(data: NuevaVentaDetalle): Promise<number> {
  try {
    const result = await executeSql(
      `INSERT INTO venta_detalles (venta_id, producto_id, lote_id, cantidad, precio_venta, precio_costo) VALUES (?, ?, ?, ?, ?, ?);`,
      [data.venta_id, data.producto_id, data.lote_id, data.cantidad, data.precio_venta, data.precio_costo]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo registrar la línea de venta: ${error}`);
  }
}

export async function getVentaDetalles(ventaId: number): Promise<VentaDetalle[]> {
  try {
    return await fetchAll<VentaDetalle>(`SELECT * FROM venta_detalles WHERE venta_id = ? ORDER BY id ASC;`, [ventaId]);
  } catch (error) {
    throw new Error(`No se pudieron cargar los detalles de venta ${ventaId}: ${error}`);
  }
}

export async function getVentasPorFecha(fecha: string): Promise<Venta[]> {
  try {
    return await fetchAll<Venta>(`SELECT * FROM ventas WHERE DATE(fecha) = DATE(?) ORDER BY fecha DESC;`, [fecha]);
  } catch (error) {
    throw new Error(`No se pudieron cargar las ventas para la fecha ${fecha}: ${error}`);
  }
}

export async function getVentasPorMetodoPago(metodoPago: string): Promise<Venta[]> {
  try {
    return await fetchAll<Venta>(`SELECT * FROM ventas WHERE metodo_pago = ? ORDER BY fecha DESC;`, [metodoPago]);
  } catch (error) {
    throw new Error(`No se pudieron cargar las ventas por método de pago ${metodoPago}: ${error}`);
  }
}
