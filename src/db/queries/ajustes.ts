import { executeSql, fetchAll } from "@/db/database";
import { AjusteInventario, NuevoAjusteInventario } from "@/models/AjusteInventario";

export async function getAllAjustes(): Promise<AjusteInventario[]> {
  try {
    return await fetchAll<AjusteInventario>(`SELECT * FROM v_ajustes_historial;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los ajustes de inventario: ${error}`);
  }
}

export async function createAjusteInventario(data: NuevoAjusteInventario): Promise<number> {
  try {
    const result = await executeSql(
      `INSERT INTO ajustes_inventario (producto_id, tipo, cantidad, motivo, stock_antes, stock_despues) VALUES (?, ?, ?, ?, ?, ?);`,
      [data.producto_id, data.tipo, data.cantidad, data.motivo, data.stock_antes, data.stock_despues]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo registrar el ajuste de inventario: ${error}`);
  }
}