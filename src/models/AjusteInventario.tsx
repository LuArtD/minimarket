export interface AjusteInventario {
  id: number;
  producto_id: number;
  producto?: string;      // de v_ajustes_historial
  categoria?: string;     // de v_ajustes_historial
  fecha: string;
  tipo: "entrada" | "salida";
  cantidad: number;
  motivo: string;
  stock_antes: number;
  stock_despues: number;
  creado_en?: string;
}

export interface NuevoAjusteInventario {
  producto_id: number;
  tipo: "entrada" | "salida";
  cantidad: number;
  motivo: string;
  stock_antes: number;
  stock_despues: number;
}