import {
  getDashboardItems,
  getKpiDiario,
  getKpiMensual,
  getKpiSemanal,
  getKpiDiaSemana,
  getKpiHoraPico,
  getKpiPorCategoria,
  getKpiMetodoPago,
  getGananciaPorVenta,
  KpiDiario,
  KpiMensual,
  KpiSemanal,
  KpiDiaSemana,
  KpiHoraPico,
  KpiPorCategoria,
  KpiMetodoPago,
  GananciaPorVenta,
} from "@/db/queries/dashboard";
import { KpiDashboardItem } from "@/models/LoteDisponible";
import { create } from "zustand";

interface DashboardState {
  items: KpiDashboardItem[];
  kpiDiario: KpiDiario[];
  kpiMensual: KpiMensual[];
  kpiSemanal: KpiSemanal[];
  kpiDiaSemana: KpiDiaSemana[];
  kpiHoraPico: KpiHoraPico[];
  kpiPorCategoria: KpiPorCategoria[];
  kpiMetodoPago: KpiMetodoPago[];
  gananciaPorVenta: GananciaPorVenta[];
  loading: boolean;
  error: string | null;
  fetchDashboard: () => Promise<void>;
  fetchKpiDiario: () => Promise<void>;
  fetchKpiMensual: () => Promise<void>;
  fetchKpiSemanal: () => Promise<void>;
  fetchKpiDiaSemana: () => Promise<void>;
  fetchKpiHoraPico: () => Promise<void>;
  fetchKpiPorCategoria: () => Promise<void>;
  fetchKpiMetodoPago: () => Promise<void>;
  fetchGananciaPorVenta: () => Promise<void>;
}

export const useDashboardVM = create<DashboardState>((set) => ({
  items: [],
  kpiDiario: [],
  kpiMensual: [],
  kpiSemanal: [],
  kpiDiaSemana: [],
  kpiHoraPico: [],
  kpiPorCategoria: [],
  kpiMetodoPago: [],
  gananciaPorVenta: [],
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
  fetchKpiSemanal: async () => {
    set({ loading: true, error: null });
    try {
      const kpiSemanal = await getKpiSemanal();
      set({ kpiSemanal, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiDiaSemana: async () => {
    set({ loading: true, error: null });
    try {
      const kpiDiaSemana = await getKpiDiaSemana();
      set({ kpiDiaSemana, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiHoraPico: async () => {
    set({ loading: true, error: null });
    try {
      const kpiHoraPico = await getKpiHoraPico();
      set({ kpiHoraPico, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiPorCategoria: async () => {
    set({ loading: true, error: null });
    try {
      const kpiPorCategoria = await getKpiPorCategoria();
      set({ kpiPorCategoria, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchKpiMetodoPago: async () => {
    set({ loading: true, error: null });
    try {
      const kpiMetodoPago = await getKpiMetodoPago();
      set({ kpiMetodoPago, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
  fetchGananciaPorVenta: async () => {
    set({ loading: true, error: null });
    try {
      const gananciaPorVenta = await getGananciaPorVenta();
      set({ gananciaPorVenta, loading: false });
    } catch (error) {
      set({ error: `${error}`, loading: false });
    }
  },
}));
