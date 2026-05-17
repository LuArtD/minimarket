export type MetodoPago = "efectivo" | "tarjeta" | "transferencia";

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string | null;
  categoria_id: number;
  precio_venta: number;
  margen_ganancia_pct: number;
  stock_minimo: number;
  stock_actual: number;
  activo: number;
  creado_en: string;
  actualizado_en: string;
}

export interface NuevoProducto {
  nombre: string;
  descripcion?: string | null;
  categoria_id: number;
  precio_venta?: number;
  margen_ganancia_pct?: number;
  stock_minimo?: number;
  activo?: number;
}

export interface ActualizarMargen {
  id: number;
  margen_ganancia_pct: number;
  motivo?: string;
}
