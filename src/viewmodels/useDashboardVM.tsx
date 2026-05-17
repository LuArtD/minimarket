import { getDashboardItems, getKpiDiario, getKpiMensual } from "@/db/queries/dashboard";
import { KpiDashboardItem } from "@/models/LoteDisponible";
import { create } from "zustand";

interface DashboardState {
  items: KpiDashboardItem[];
  kpiDiario: any[];
  kpiMensual: any[];
  loading: boolean;
  error: string | null;
  fetchDashboard: () => Promise<void>;
  fetchKpiDiario: () => Promise<void>;
  fetchKpiMensual: () => Promise<void>;
}

export const useDashboardVM = create<DashboardState>((set) => ({
  items: [],
  kpiDiario: [],
  kpiMensual: [],
  loading: false,
  error: null,
  fetchDashboard: async () => {
    set({ loading: true, error: null });
    try {
      const items = await getDashboardItems();
      set({ items, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiDiario: async () => {
    set({ loading: true, error: null });
    try {
      const kpiDiario = await getKpiDiario();
      set({ kpiDiario, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiMensual: async () => {
    set({ loading: true, error: null });
    try {
      const kpiMensual = await getKpiMensual();
      set({ kpiMensual, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
