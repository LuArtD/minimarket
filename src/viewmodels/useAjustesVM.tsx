import { createAjusteInventario, getAllAjustes } from "@/db/queries/ajustes";
import { AjusteInventario, NuevoAjusteInventario } from "@/models/AjusteInventario";
import { create } from "zustand";

interface AjustesState {
  items: AjusteInventario[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: NuevoAjusteInventario) => Promise<void>;
}

export const useAjustesVM = create<AjustesState>((set) => ({
  items: [],
  loading: false,
  error: null,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const items = await getAllAjustes();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  create: async (data) => {
    set({ loading: true, error: null });
    try {
      await createAjusteInventario(data);
      const items = await getAllAjustes();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
