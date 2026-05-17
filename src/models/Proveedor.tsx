export interface Proveedor {
  id: number;
  nombre: string;
  contacto?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  activo: number;
  creado_en: string;
}

export type NuevoProveedor = Omit<Proveedor, "id" | "creado_en" | "activo"> & {
  activo?: number;
};
