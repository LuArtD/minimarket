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
