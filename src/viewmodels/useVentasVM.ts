import { executeSql } from "@/db/database";
import { addVentaDetalle, createVenta, getAllVentas, getVentaDetalles } from "@/db/queries/ventas";
import { NuevaVenta, Venta } from "@/models/Venta";
import { VentaDetalle } from "@/models/VentaDetalle";
import { resolveVentaDetalleLineas, VentaItemRequest } from "@/services/FifoService";
import { create } from "zustand";

interface VentasState {
  items: Venta[];
  selectedDetalle: VentaDetalle[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: NuevaVenta) => Promise<number | null>;
  createWithItems: (venta: NuevaVenta, items: VentaItemRequest[]) => Promise<number | null>;
  fetchDetalles: (ventaId: number) => Promise<void>;
}

export const useVentasVM = create<VentasState>((set) => ({
  items: [],
  selectedDetalle: [],
  loading: false,
  error: null,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const items = await getAllVentas();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  create: async (data) => {
    set({ loading: true, error: null });
    try {
      const id = await createVenta(data);
      const items = await getAllVentas();
      set({ items, loading: false });
      return id;
    } catch (error) {
      set({ error: `${error}`, loading: false });
      return null;
    }
  },
  createWithItems: async (venta, items) => {
    set({ loading: true, error: null });
    let ventaId: number | null = null;
    try {
      const lineas = await resolveVentaDetalleLineas(items);
      ventaId = await createVenta(venta);
      for (const linea of lineas) {
        await addVentaDetalle({ ...linea, venta_id: ventaId });
      }
      const allVentas = await getAllVentas();
      set({ items: allVentas, loading: false });
      return ventaId;
    } catch (error) {
      if (ventaId) {
        await executeSql(`DELETE FROM ventas WHERE id = ?;`, [ventaId]);
      }
      set({ error: `${error}`, loading: false });
      return null;
    }
  },
  fetchDetalles: async (ventaId) => {
    set({ loading: true, error: null });
    try {
      const detalles = await getVentaDetalles(ventaId);
      set({ selectedDetalle: detalles, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
