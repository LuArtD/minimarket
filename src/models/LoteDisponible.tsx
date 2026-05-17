export interface LoteDisponible {
  lote_id: number;
  producto: string;
  producto_id: number;
  fecha_compra: string;
  compra_id: number;
  proveedor: string;
  cantidad_original: number;
  cantidad_restante: number;
  precio_costo: number;
  precio_venta_lote: number;
}

export interface VentaPorProducto {
  producto_id: number;
  cantidad: number;
}

export interface KpiDashboardItem {
  kpi: string;
  valor: string;
}
