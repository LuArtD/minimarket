import { createCompra, createCompraConDetalles, getAllCompras, getCompraDetalles } from "@/db/queries/compras";
import { Compra, NuevoCompra } from "@/models/Compra";
import { CompraDetalle, NuevoCompraDetalle } from "@/models/CompraDetalle";
import { create } from "zustand";

interface ComprasState {
  items: Compra[];
  detalles: CompraDetalle[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  fetchDetalles: (compraId: number) => Promise<void>;
  create: (data: NuevoCompra) => Promise<void>;
  createConDetalles: (header: NuevoCompra, detalles: NuevoCompraDetalle[]) => Promise<number>;
}

export const useComprasVM = create<ComprasState>((set) => ({
  items: [],
  detalles: [],
  loading: false,
  error: null,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const items = await getAllCompras();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchDetalles: async (compraId) => {
    set({ loading: true, error: null });
    try {
      const detalles = await getCompraDetalles(compraId);
      set({ detalles, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  create: async (data) => {
    set({ loading: true, error: null });
    try {
      await createCompra(data);
      const items = await getAllCompras();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  createConDetalles: async (header, detalles) => {
    set({ loading: true, error: null });
    try {
      const compraId = await createCompraConDetalles(header, detalles);
      const items = await getAllCompras();
      set({ items, loading: false });
      return compraId;
    } catch (error) {
      set({ error: `${error}`, loading: false });
      throw error;
    }
  },
}));
