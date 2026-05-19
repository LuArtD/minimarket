import { executeSql, fetchAll, fetchOne } from "@/db/database";
import { NuevoProveedor, Proveedor } from "@/models/Proveedor";

export async function getAllProveedores(): Promise<Proveedor[]> {
  try {
    return await fetchAll<Proveedor>(`SELECT * FROM proveedores ORDER BY nombre ASC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los proveedores: ${error}`);
  }
}

export async function getProveedorById(id: number): Promise<Proveedor | null> {
  try {
    return await fetchOne<Proveedor>(`SELECT * FROM proveedores WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`Error buscando proveedor ${id}: ${error}`);
  }
}

export async function createProveedor(data: NuevoProveedor): Promise<number> {
  try {
    const activo = data.activo ?? 1;
    const result = await executeSql(
      `INSERT INTO proveedores (nombre, contacto, telefono, email, direccion, activo) VALUES (?, ?, ?, ?, ?, ?);`,
      [data.nombre, data.contacto ?? null, data.telefono ?? null, data.email ?? null, data.direccion ?? null, activo]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo crear el proveedor: ${error}`);
  }
}

export async function updateProveedor(id: number, data: Partial<NuevoProveedor>): Promise<void> {
  try {
    await executeSql(
      `UPDATE proveedores SET nombre = COALESCE(?, nombre), contacto = COALESCE(?, contacto), telefono = COALESCE(?, telefono), email = COALESCE(?, email), direccion = COALESCE(?, direccion), activo = COALESCE(?, activo) WHERE id = ?;`,
      [data.nombre ?? null, data.contacto ?? null, data.telefono ?? null, data.email ?? null, data.direccion ?? null, data.activo ?? null, id]
    );
  } catch (error) {
    throw new Error(`No se pudo actualizar el proveedor ${id}: ${error}`);
  }
}

export async function deleteProveedor(id: number): Promise<void> {
  try {
    await executeSql(`DELETE FROM proveedores WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`No se pudo eliminar el proveedor ${id}: ${error}`);
  }
}
