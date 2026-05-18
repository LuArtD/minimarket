import { fetchAll } from "@/db/database";
import { KpiDashboardItem } from "@/models/LoteDisponible";

export async function getDashboardItems(): Promise<KpiDashboardItem[]> {
  try {
    return await fetchAll<KpiDashboardItem>(`SELECT * FROM v_dashboard;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el dashboard: ${error}`);
  }
}

export interface KpiDiario {
  dia: string;
  num_ventas: number;
  ingresos: number;
  costos: number;
  ganancia_bruta: number;
  ganancia_bruta_promedio: number;
}

export interface KpiMensual {
  mes: string;
  num_ventas: number;
  ingresos: number;
  costos: number;
  ganancia_bruta: number;
  total_efectivo: number;
  total_tarjeta: number;
  total_transferencia: number;
}

export interface KpiSemanal {
  semana: string;
  num_ventas: number;
  ingresos: number;
  costos: number;
  ganancia_bruta: number;
  ticket_promedio: number;
}

export interface KpiDiaSemana {
  dia_semana: string;
  orden: string;
  num_ventas: number;
  ticket_promedio: number;
  ingresos_total: number;
  ganancia_total: number;
}

export interface KpiHoraPico {
  hora: string;
  num_ventas: number;
  ingresos: number;
  ticket_promedio: number;
}

export interface KpiPorCategoria {
  categoria: string;
  num_transacciones: number;
  unidades_vendidas: number;
  ingresos: number;
  costos: number;
  ganancia_bruta: number;
  margen_pct: number;
}

export interface KpiMetodoPago {
  metodo_pago: string;
  num_ventas: number;
  total_cobrado: number;
  ticket_promedio: number;
}

export interface GananciaPorVenta {
  venta_id: number;
  fecha: string;
  metodo_pago: string;
  ingreso: number;
  costo: number;
  ganancia_bruta: number;
  margen_pct: number;
}

export async function getKpiDiario(): Promise<KpiDiario[]> {
  try {
    return await fetchAll<KpiDiario>(`SELECT * FROM v_kpi_diario ORDER BY dia DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los KPIs diarios: ${error}`);
  }
}

export async function getKpiMensual(): Promise<KpiMensual[]> {
  try {
    return await fetchAll<KpiMensual>(`SELECT * FROM v_kpi_mensual ORDER BY mes DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los KPIs mensuales: ${error}`);
  }
}

export async function getKpiSemanal(): Promise<KpiSemanal[]> {
  try {
    return await fetchAll<KpiSemanal>(`SELECT * FROM v_kpi_semanal ORDER BY semana DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los KPIs semanales: ${error}`);
  }
}

export async function getKpiDiaSemana(): Promise<KpiDiaSemana[]> {
  try {
    return await fetchAll<KpiDiaSemana>(`SELECT * FROM v_kpi_dia_semana ORDER BY ingresos_total DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar KPI por día de semana: ${error}`);
  }
}

export async function getKpiHoraPico(): Promise<KpiHoraPico[]> {
  try {
    return await fetchAll<KpiHoraPico>(`SELECT * FROM v_kpi_hora_pico ORDER BY num_ventas DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar KPI hora pico: ${error}`);
  }
}

export async function getKpiPorCategoria(): Promise<KpiPorCategoria[]> {
  try {
    return await fetchAll<KpiPorCategoria>(`SELECT * FROM v_kpi_por_categoria ORDER BY ganancia_bruta DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar KPI por categoría: ${error}`);
  }
}

export async function getKpiMetodoPago(): Promise<KpiMetodoPago[]> {
  try {
    return await fetchAll<KpiMetodoPago>(`SELECT * FROM v_kpi_metodo_pago;`);
  } catch (error) {
    throw new Error(`No se pudo cargar KPI por método de pago: ${error}`);
  }
}

export async function getGananciaPorVenta(): Promise<GananciaPorVenta[]> {
  try {
    return await fetchAll<GananciaPorVenta>(`SELECT * FROM v_ganancia_por_venta ORDER BY fecha DESC;`);
  } catch (error) {
    throw new Error(`No se pudo cargar ganancia por venta: ${error}`);
  }
}