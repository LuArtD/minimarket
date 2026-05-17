import { MetodoPago } from "./Producto";

export interface Venta {
  id: number;
  fecha: string;
  metodo_pago: MetodoPago;
  total: number;
  costo_total: number;
  observaciones?: string | null;
  creado_en: string;
}

export interface NuevaVenta {
  fecha?: string;
  metodo_pago: MetodoPago;
  observaciones?: string | null;
}
