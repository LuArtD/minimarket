export interface HistorialMargen {
  id: number;
  producto_id: number;
  margen_anterior: number;
  margen_nuevo: number;
  precio_venta_anterior: number;
  precio_venta_nuevo: number;
  motivo?: string | null;
  fecha: string;
}

export interface HistorialMargenView {
  id: number;
  fecha: string;
  producto: string;
  categoria: string;
  margen_pct_antes: number;
  margen_pct_despues: number;
  precio_antes: number;
  precio_despues: number;
  diferencia_precio: number;
  motivo: string;
}
