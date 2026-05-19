export interface CompraDetalle {
  id: number;
  compra_id: number;
  producto_id: number;
  cantidad: number;
  cantidad_restante: number;
  precio_costo: number;
  precio_venta_lote: number;
  subtotal: number;
  creado_en: string;
}

export interface NuevoCompraDetalle {
  compra_id: number;
  producto_id: number;
  cantidad: number;
  precio_costo: number;
}
