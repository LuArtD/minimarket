export interface Compra {
  id: number;
  proveedor_id: number;
  fecha: string;
  nro_factura?: string | null;
  observaciones?: string | null;
  total: number;
  creado_en: string;
}

export interface NuevoCompra {
  proveedor_id: number;
  fecha?: string;
  nro_factura?: string | null;
  observaciones?: string | null;
}
