import {
    createProducto,
    getAllProductos,
    getLotesDisponibles,
    getReposition,
    getStockAlertas,
    updateMargen,
    updateProducto,
    getAllHistorialMargenes,
    getKpiMargenProducto,
    getTop10MasVendidos,
    getTop10MenosVendidos,
    getProductosSinVentas,
    getValorInventario,
    getCapitalInmovilizado,
    KpiMargenProducto,
    TopProducto,
    ProductoSinVentas,
    ValorInventarioItem,
    CapitalInmovilizado,
} from "@/db/queries/productos";
import { HistorialMargen, HistorialMargenView } from "@/models/HistorialMargen";
import { LoteDisponible } from "@/models/LoteDisponible";
import { ActualizarMargen, NuevoProducto, Producto } from "@/models/Producto";
import { create } from "zustand";

interface ProductosState {
  items: Producto[];
  stockAlertas: Producto[];
  reposicion: Producto[];
  lotes: LoteDisponible[];
  historialMargenes: HistorialMargenView[];
  kpiMargenProducto: KpiMargenProducto[];
  top10MasVendidos: TopProducto[];
  top10MenosVendidos: { producto: string; categoria: string; unidades_vendidas: number; stock_actual: number }[];
  productosSinVentas: ProductoSinVentas[];
  valorInventario: ValorInventarioItem[];
  capitalInmovilizado: CapitalInmovilizado[];
  loading: boolean;
  error: string | null;
  fetchAll: (showLoading?: boolean) => Promise<void>;
  create: (data: NuevoProducto) => Promise<void>;
  update: (id: number, data: Partial<NuevoProducto>) => Promise<void>;
  updateMargen: (data: ActualizarMargen) => Promise<void>;
  fetchStockAlertas: () => Promise<void>;
  fetchReposition: () => Promise<void>;
  fetchLotesDisponibles: (productoId: number) => Promise<void>;
  fetchAllHistorialMargenes: () => Promise<void>;
  fetchKpiMargenProducto: () => Promise<void>;
  fetchTop10MasVendidos: () => Promise<void>;
  fetchTop10MenosVendidos: () => Promise<void>;
  fetchProductosSinVentas: () => Promise<void>;
  fetchValorInventario: () => Promise<void>;
  fetchCapitalInmovilizado: () => Promise<void>;
}

export const useProductosVM = create<ProductosState>((set) => ({
  items: [],
  stockAlertas: [],
  reposicion: [],
  lotes: [],
  historialMargenes: [],
  kpiMargenProducto: [],
  top10MasVendidos: [],
  top10MenosVendidos: [],
  productosSinVentas: [],
  valorInventario: [],
  capitalInmovilizado: [],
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
  fetchAllHistorialMargenes: async () => {
    set({ loading: true, error: null });
    try {
      const historialMargenes = await getAllHistorialMargenes();
      set({ historialMargenes, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiMargenProducto: async () => {
    set({ loading: true, error: null });
    try {
      const kpiMargenProducto = await getKpiMargenProducto();
      set({ kpiMargenProducto, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchTop10MasVendidos: async () => {
    set({ loading: true, error: null });
    try {
      const top10MasVendidos = await getTop10MasVendidos();
      set({ top10MasVendidos, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchTop10MenosVendidos: async () => {
    set({ loading: true, error: null });
    try {
      const top10MenosVendidos = await getTop10MenosVendidos();
      set({ top10MenosVendidos, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchProductosSinVentas: async () => {
    set({ loading: true, error: null });
    try {
      const productosSinVentas = await getProductosSinVentas();
      set({ productosSinVentas, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchValorInventario: async () => {
    set({ loading: true, error: null });
    try {
      const valorInventario = await getValorInventario();
      set({ valorInventario, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchCapitalInmovilizado: async () => {
    set({ loading: true, error: null });
    try {
      const capitalInmovilizado = await getCapitalInmovilizado();
      set({ capitalInmovilizado, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
