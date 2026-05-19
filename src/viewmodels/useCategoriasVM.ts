import { createCategoria, deleteCategoria, getAllCategorias, updateCategoria } from "@/db/queries/categorias";
import { Categoria, NuevaCategoria } from "@/models/Categoria";
import { create } from "zustand";

interface CategoriasState {
  items: Categoria[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: NuevaCategoria) => Promise<void>;
  update: (id: number, data: Partial<NuevaCategoria>) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export const useCategoriasVM = create<CategoriasState>((set) => ({
  items: [],
  loading: false,
  error: null,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const items = await getAllCategorias();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  create: async (data) => {
    set({ loading: true, error: null });
    try {
      await createCategoria(data);
      const items = await getAllCategorias();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  update: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await updateCategoria(id, data);
      const items = await getAllCategorias();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  remove: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteCategoria(id);
      const items = await getAllCategorias();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
