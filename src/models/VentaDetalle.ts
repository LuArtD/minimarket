export interface VentaDetalle {
  id: number;
  venta_id: number;
  producto_id: number;
  lote_id: number;
  cantidad: number;
  precio_venta: number;
  precio_costo: number;
  subtotal: number;
  costo_subtotal: number;
  creado_en: string;
}

export interface NuevaVentaDetalle {
  venta_id: number;
  producto_id: number;
  lote_id: number;
  cantidad: number;
  precio_venta: number;
  precio_costo: number;
}
