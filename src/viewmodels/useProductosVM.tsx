import {
    createProducto,
    getAllProductos,
    getLotesDisponibles,
    getReposition,
    getStockAlertas,
    updateMargen,
    updateProducto,
} from "@/db/queries/productos";
import { LoteDisponible } from "@/models/LoteDisponible";
import { ActualizarMargen, NuevoProducto, Producto } from "@/models/Producto";
import { create } from "zustand";

interface ProductosState {
  items: Producto[];
  stockAlertas: Producto[];
  reposicion: Producto[];
  lotes: LoteDisponible[];
  loading: boolean;
  error: string | null;
  fetchAll: (showLoading?: boolean) => Promise<void>;
  create: (data: NuevoProducto) => Promise<void>;
  update: (id: number, data: Partial<NuevoProducto>) => Promise<void>;
  updateMargen: (data: ActualizarMargen) => Promise<void>;
  fetchStockAlertas: () => Promise<void>;
  fetchReposition: () => Promise<void>;
  fetchLotesDisponibles: (productoId: number) => Promise<void>;
}

export const useProductosVM = create<ProductosState>((set) => ({
  items: [],
  stockAlertas: [],
  reposicion: [],
  lotes: [],
  loading: false,
  error: null,
  fetchAll: async (showLoading = true) => {
    if (showLoading) set({ loading: true, error: null });
    try {
      const items = await getAllProductos();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  create: async (data) => {
    set({ loading: true, error: null });
    try {
      await createProducto(data);
      const items = await getAllProductos();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  update: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await updateProducto(id, data);
      const items = await getAllProductos();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  updateMargen: async (data) => {
    set({ loading: true, error: null });
    try {
      await updateMargen(data);
      const items = await getAllProductos();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchStockAlertas: async () => {
    set({ loading: true, error: null });
    try {
      const stockAlertas = await getStockAlertas();
      set({ stockAlertas, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchReposition: async () => {
    set({ loading: true, error: null });
    try {
      const reposicion = await getReposition();
      set({ reposicion, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchLotesDisponibles: async (productoId) => {
    set({ loading: true, error: null });
    try {
      const lotes = await getLotesDisponibles(productoId);
      set({ lotes, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
