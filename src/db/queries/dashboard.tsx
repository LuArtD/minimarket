import { fetchAll } from "@/db/database";
import { KpiDashboardItem } from "@/models/LoteDisponible";

export async function getDashboardItems(): Promise<KpiDashboardItem[]> {
  try {
    return await fetchAll<KpiDashboardItem>(`SELECT * FROM v_dashboard;`);
  } catch (error) {
    throw new Error(`No se pudo cargar el dashboard: ${error}`);
  }
}

export async function getKpiDiario(): Promise<any[]> {
  try {
    return await fetchAll(`SELECT * FROM v_kpi_diario ORDER BY dia DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los KPIs diarios: ${error}`);
  }
}

export async function getKpiMensual(): Promise<any[]> {
  try {
    return await fetchAll(`SELECT * FROM v_kpi_mensual ORDER BY mes DESC;`);
  } catch (error) {
    throw new Error(`No se pudieron cargar los KPIs mensuales: ${error}`);
  }
}