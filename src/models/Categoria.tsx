export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string | null;
  activa: number;
  creado_en: string;
}

export type NuevaCategoria = Omit<Categoria, "id" | "creado_en" | "activa"> & {
  activa?: number;
};
