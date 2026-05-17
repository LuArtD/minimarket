import { executeSql, fetchAll, fetchOne } from "@/db/database";
import { Categoria, NuevaCategoria } from "@/models/Categoria";

export async function getAllCategorias(): Promise<Categoria[]> {
  try {
    return await fetchAll<Categoria>(`SELECT * FROM categorias ORDER BY nombre ASC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar las categorías: ${error}`);
  }
}

export async function getCategoriaById(id: number): Promise<Categoria | null> {
  try {
    return await fetchOne<Categoria>(`SELECT * FROM categorias WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`Error buscando categoría ${id}: ${error}`);
  }
}

export async function createCategoria(data: NuevaCategoria): Promise<number> {
  try {
    const activo = data.activa ?? 1;
    const result = await executeSql(
      `INSERT INTO categorias (nombre, descripcion, activa) VALUES (?, ?, ?);`,
      [data.nombre, data.descripcion ?? null, activo]
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    throw new Error(`No se pudo crear la categoría: ${error}`);
  }
}

export async function updateCategoria(id: number, data: Partial<NuevaCategoria>): Promise<void> {
  try {
    await executeSql(
      `UPDATE categorias SET nombre = COALESCE(?, nombre), descripcion = COALESCE(?, descripcion), activa = COALESCE(?, activa) WHERE id = ?;`,
      [data.nombre ?? null, data.descripcion ?? null, data.activa ?? null, id]
    );
  } catch (error) {
    throw new Error(`No se pudo actualizar la categoría ${id}: ${error}`);
  }
}

export async function deleteCategoria(id: number): Promise<void> {
  try {
    await executeSql(`DELETE FROM categorias WHERE id = ?;`, [id]);
  } catch (error) {
    throw new Error(`No se pudo eliminar la categoría ${id}: ${error}`);
  }
}
