import { createProveedor, deleteProveedor, getAllProveedores, updateProveedor } from "@/db/queries/proveedores";
import { NuevoProveedor, Proveedor } from "@/models/Proveedor";
import { create } from "zustand";

interface ProveedoresState {
  items: Proveedor[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: NuevoProveedor) => Promise<void>;
  update: (id: number, data: Partial<NuevoProveedor>) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export const useProveedoresVM = create<ProveedoresState>((set) => ({
  items: [],
  loading: false,
  error: null,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const items = await getAllProveedores();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  create: async (data) => {
    set({ loading: true, error: null });
    try {
      await createProveedor(data);
      const items = await getAllProveedores();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  update: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await updateProveedor(id, data);
      const items = await getAllProveedores();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  remove: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteProveedor(id);
      const items = await getAllProveedores();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
