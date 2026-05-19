import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useCategoriasVM } from '@/viewmodels/useCategoriasVM';
import { useDashboardVM } from '@/viewmodels/useDashboardVM';
import { useAjustesVM } from '@/viewmodels/useAjustesVM';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-gifted-charts';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

type Periodo = 'dia' | 'semana' | 'mes';
type TabRentabilidad = 'categorias' | 'productos' | 'menos' | 'zombies';
type TabAlertas = 'stock' | 'precio';

export default function DashboardScreen() {
  const { valorInventario, top10MasVendidos, capitalInmovilizado, reposicion, top10MenosVendidos, productosSinVentas, kpiMargenProducto, historialMargenes, loading: loadingInv, fetchValorInventario, fetchTop10MasVendidos, fetchCapitalInmovilizado, fetchReposition, fetchTop10MenosVendidos, fetchProductosSinVentas, fetchKpiMargenProducto, fetchAllHistorialMargenes } = useProductosVM();
  const { items: categorias, loading: loadingCat, fetchAll: fetchCategorias } = useCategoriasVM();
  const { kpiDiario, kpiSemanal, kpiMensual, kpiDiaSemana, kpiHoraPico, kpiPorCategoria, kpiMetodoPago, loading: loadingKpi, fetchKpiDiario, fetchKpiSemanal, fetchKpiMensual, fetchKpiDiaSemana, fetchKpiHoraPico, fetchKpiPorCategoria, fetchKpiMetodoPago } = useDashboardVM();
  const { items: ajustes, loading: loadingAjustes, fetchAll: fetchAjustes } = useAjustesVM();
  const [periodo, setPeriodo] = useState<Periodo>('dia');
  const [tabRentabilidad, setTabRentabilidad] = useState<TabRentabilidad>('categorias');
  const [tabAlertas, setTabAlertas] = useState<TabAlertas>('stock');
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      fetchValorInventario();
      fetchCategorias();
      fetchTop10MasVendidos();
      fetchKpiDiario();
      fetchKpiSemanal();
      fetchKpiMensual();
      fetchCapitalInmovilizado();
      fetchReposition();
      fetchKpiDiaSemana();
      fetchKpiHoraPico();
      fetchKpiPorCategoria();
      fetchKpiMetodoPago();
      fetchTop10MenosVendidos();
      fetchProductosSinVentas();
      fetchKpiMargenProducto();
      fetchAllHistorialMargenes();
      fetchAjustes();
    }
  }, [isFocused]);

  const stats = useMemo(() => {
    let totalCosto = 0;
    let totalVenta = 0;
    let totalGanancia = 0;
    let totalInmovilizado = 0;

    valorInventario.forEach(item => {
      totalCosto += item.valor_a_costo || 0;
      totalVenta += item.valor_a_venta || 0;
      totalGanancia += item.ganancia_potencial || 0;
    });

    capitalInmovilizado.forEach(item => {
      totalInmovilizado += item.capital_inmovilizado || 0;
    });

    return {
      totalCosto,
      totalVenta,
      totalGanancia,
      totalInmovilizado,
      totalProductos: valorInventario.length,
      totalCategorias: categorias.length,
      productosReponer: reposicion.length,
    };
  }, [valorInventario, categorias, capitalInmovilizado, reposicion]);

  const chartConfig = useMemo(() => {
    const periodos: Record<Periodo, { data: Array<{ value: number; label?: string }>; title: string }> = {
      dia: {
        data: kpiDiario.slice(0, 7).reverse().map(d => ({
          value: d.ingresos,
          label: d.dia.slice(5),
        })),
        title: 'Últimos 7 días',
      },
      semana: {
        data: kpiSemanal.slice(0, 8).reverse().map(d => ({
          value: d.ingresos,
          label: d.semana.slice(2),
        })),
        title: 'Últimas 8 semanas',
      },
      mes: {
        data: kpiMensual.slice(0, 6).reverse().map(d => ({
          value: d.ingresos,
          label: d.mes.slice(2),
        })),
        title: 'Últimos 6 meses',
      },
    };

    return periodos[periodo];
  }, [periodo, kpiDiario, kpiSemanal, kpiMensual]);

  const { width: screenWidth } = useWindowDimensions();
  const chartContainerPadding = Spacing.lg * 2;
  const chartWidth = screenWidth - chartContainerPadding;
  const minSpacing = 40;

  const lineData = useMemo(() => {
    const raw = periodo === 'dia' ? kpiDiario.slice(0, 7).reverse()
      : periodo === 'semana' ? kpiSemanal.slice(0, 8).reverse()
      : kpiMensual.slice(0, 6).reverse();

    const dataLength = raw.length;
    const maxSpacing = 60;
    const calculatedSpacing = dataLength > 1 ? (chartWidth - 20) / (dataLength - 1) : maxSpacing;
    const spacing = Math.min(Math.max(calculatedSpacing, minSpacing), maxSpacing);

    return {
      ingresos: raw.map((d: any) => ({ value: d.ingresos, label: periodo === 'dia' ? d.dia.slice(5) : periodo === 'semana' ? d.semana.slice(2) : d.mes.slice(2) })),
      costos: raw.map((d: any) => ({ value: d.costos })),
      ganancia: raw.map((d: any) => ({ value: d.ganancia_bruta })),
      spacing,
    };
  }, [periodo, kpiDiario, kpiSemanal, kpiMensual, chartWidth]);

  const dailyStats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayData = kpiDiario.find(d => d.dia === today);
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthData = kpiMensual.find(m => m.mes === currentMonth);

    return {
      ventasHoy: todayData?.num_ventas || 0,
      ingresosHoy: todayData?.ingresos || 0,
      gananciaHoy: todayData?.ganancia_bruta || 0,
      ticketHoy: todayData?.num_ventas ? todayData.ingresos / todayData.num_ventas : 0,
      ingresosMes: monthData?.ingresos || 0,
      gananciaMes: monthData?.ganancia_bruta || 0,
    };
  }, [kpiDiario, kpiMensual]);

  const metodoPagoData = useMemo(() => {
    return kpiMetodoPago.map(m => ({
      value: m.total_cobrado,
      color: m.metodo_pago === 'efectivo' ? Colors.secondary : m.metodo_pago === 'tarjeta' ? Colors.primary : Colors.tertiary,
      text: m.metodo_pago.charAt(0).toUpperCase() + m.metodo_pago.slice(1),
    }));
  }, [kpiMetodoPago]);

  const diaSemanaData = useMemo(() => {
    return kpiDiaSemana.map(d => ({
      label: d.dia_semana.slice(0, 3),
      value: d.ingresos_total,
      frontColor: Colors.primary,
    }));
  }, [kpiDiaSemana]);

  const horaPicoData = useMemo(() => {
    return kpiHoraPico.slice(0, 12).map(h => ({
      label: `${h.hora}h`,
      value: h.num_ventas,
      frontColor: Colors.secondary,
    }));
  }, [kpiHoraPico]);

  const loading = loadingInv || loadingCat || loadingKpi || loadingAjustes;

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color={Colors.primary} />;

  return (
    <SafeScreen>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Inventory Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Resumen de Inventario</Text>
            
            <View style={styles.row}>
              <StatItem label="Valor a Costo" value={stats.totalCosto} color={Colors.white} />
              <StatItem label="Valor a Venta" value={stats.totalVenta} color={Colors.white} />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <StatItem label="Ganancia Potencial" value={stats.totalGanancia} color={Colors.white} />
              <StatItem label="Capital Inmovilizado" value={stats.totalInmovilizado} color={Colors.warning} />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <StatItem label="Productos a Reponer" value={stats.productosReponer} isNumber color={Colors.danger} />
              <StatItem label="Total Categorías" value={stats.totalCategorias} isNumber color={Colors.white} />
            </View>
          </View>

          {/* Daily & Monthly KPIs */}
          <View style={styles.kpiCard}>
            <View style={styles.kpiSection}>
              <Text style={styles.kpiSectionTitle}>Hoy</Text>
              <View style={styles.kpiGrid}>
                <KpiItem label="Ventas" value={dailyStats.ventasHoy} isNumber />
                <KpiItem label="Ingresos" value={dailyStats.ingresosHoy} />
                <KpiItem label="Ganancia" value={dailyStats.gananciaHoy} color={Colors.secondary} />
                <KpiItem label="Ticket Prom." value={dailyStats.ticketHoy} />
              </View>
            </View>

            <View style={styles.kpiDivider} />

            <View style={styles.kpiSection}>
              <Text style={styles.kpiSectionTitle}>Este Mes</Text>
              <View style={styles.kpiGrid}>
                <KpiItem label="Ingresos" value={dailyStats.ingresosMes} />
                <KpiItem label="Ganancia" value={dailyStats.gananciaMes} color={Colors.secondary} />
              </View>
            </View>
          </View>

          {/* Sales Evolution Chart */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Evolución de Ventas</Text>
              <View style={styles.periodSelector}>
                {(['dia', 'semana', 'mes'] as Periodo[]).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.periodBtn, periodo === p && styles.periodBtnActive]}
                    onPress={() => setPeriodo(p)}
                  >
                    <Text style={[styles.periodText, periodo === p && styles.periodTextActive]}>
                      {p === 'dia' ? 'Día' : p === 'semana' ? 'Semana' : 'Mes'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {lineData.ingresos.length > 0 ? (
              <>
                <View style={{ width: '100%', overflow: 'hidden' }}>
                  <LineChart
                    data={lineData.ingresos}
                    data2={lineData.costos}
                    data3={lineData.ganancia}
                    color1={Colors.primary}
                    color2={Colors.outline}
                    color3={Colors.secondary}
                    thickness={2}
                    hideDataPoints={false}
                    dataPointsHeight={4}
                    dataPointsWidth={4}
                    dataPointsColor={Colors.primary}
                    dataPointsRadius={2}
                    spacing={lineData.spacing}
                    hideRules
                    yAxisColor={Colors.outlineVariant}
                    yAxisThickness={1}
                    xAxisColor={Colors.outlineVariant}
                    xAxisThickness={1}
                    noOfSections={4}
                    xAxisLabelTextStyle={{ color: Colors.textMuted, fontSize: 10 }}
                    yAxisTextStyle={{ color: Colors.textMuted, fontSize: 10 }}
                    initialSpacing={10}
                    endSpacing={0}
                    isAnimated
                    animationDuration={600}
                    showVerticalLines
                  curved
                  hideYAxisText={false}
                  height={120}
                />
                </View>
                <View style={styles.legend}>
                  <LegendItem color={Colors.primary} label="Ingresos" />
                  <LegendItem color={Colors.outline} label="Costos" />
                  <LegendItem color={Colors.secondary} label="Ganancia" />
                </View>
              </>
            ) : (
              <Text style={styles.emptyText}>Sin datos de ventas aún.</Text>
            )}
          </View>

          {/* Patrones de Compra */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Patrones de Compra</Text>
            <View style={styles.subSections}>
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>Día más Rentable</Text>
                <BarChart
                  data={diaSemanaData}
                  barWidth={24}
                  spacing={16}
                  roundedTop
                  hideRules
                  yAxisColor={Colors.outlineVariant}
                  xAxisColor={Colors.outlineVariant}
                  noOfSections={3}
                  xAxisLabelTextStyle={styles.chartLabelText}
                  yAxisTextStyle={styles.chartLabelText}
                  initialSpacing={5}
                  endSpacing={5}
                  height={120}
                />
              </View>
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>Hora Pico</Text>
                <BarChart
                  data={horaPicoData}
                  barWidth={16}
                  spacing={8}
                  roundedTop
                  hideRules
                  yAxisColor={Colors.outlineVariant}
                  xAxisColor={Colors.outlineVariant}
                  noOfSections={3}
                  xAxisLabelTextStyle={styles.chartLabelText}
                  yAxisTextStyle={styles.chartLabelText}
                  initialSpacing={5}
                  endSpacing={5}
                  height={120}
                />
              </View>
            </View>
          </View>

          {/* Métodos de Pago */}
          {metodoPagoData.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Métodos de Pago</Text>
              <View style={styles.pieContainer}>
                <PieChart
                  data={metodoPagoData}
                  donut
                  innerRadius={40}
                  radius={80}
                  centerLabelComponent={() => (
                    <View style={styles.centerLabel}>
                      <Text style={styles.centerLabelValue}>${kpiMetodoPago.reduce((sum, m) => sum + m.total_cobrado, 0).toFixed(0)}</Text>
                      <Text style={styles.centerLabelText}>Total</Text>
                    </View>
                  )}
                />
              </View>
              <View style={styles.paymentDetails}>
                {kpiMetodoPago.map(m => (
                  <View key={m.metodo_pago} style={styles.paymentDetail}>
                    <View style={[styles.paymentDot, { backgroundColor: m.metodo_pago === 'efectivo' ? Colors.secondary : m.metodo_pago === 'tarjeta' ? Colors.primary : Colors.tertiary }]} />
                    <Text style={styles.paymentLabel}>{m.metodo_pago.charAt(0).toUpperCase() + m.metodo_pago.slice(1)}</Text>
                    <Text style={styles.paymentValue}>${m.total_cobrado.toFixed(2)}</Text>
                    <Text style={styles.paymentTicket}>Ticket: ${m.ticket_promedio.toFixed(2)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Rentabilidad por Categoría */}
          {kpiPorCategoria.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Rentabilidad por Categoría</Text>
              {kpiPorCategoria.slice(0, 5).map(cat => (
                <View key={cat.categoria} style={styles.categoryRow}>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{cat.categoria}</Text>
                    <Text style={styles.categoryTransactions}>{cat.num_transacciones} transacciones</Text>
                  </View>
                  <View style={styles.categoryMetrics}>
                    <Text style={styles.categoryRevenue}>${cat.ingresos.toFixed(2)}</Text>
                    <Text style={styles.categoryMargin}>Margen: {cat.margen_pct}%</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Rankings Tabs */}
          <View style={styles.sectionCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer} contentContainerStyle={styles.tabContainerContent}>
              {([['categorias', 'Categorías'], ['productos', 'Más Vendidos'], ['menos', 'Menos Vendidos'], ['zombies', 'Sin Ventas']] as [TabRentabilidad, string][]).map(([key, label]) => (
                <TouchableOpacity key={key} style={[styles.tab, tabRentabilidad === key && styles.tabActive]} onPress={() => setTabRentabilidad(key)}>
                  <Text style={[styles.tabText, tabRentabilidad === key && styles.tabTextActive]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {tabRentabilidad === 'categorias' && kpiPorCategoria.map(cat => (
              <View key={cat.categoria} style={styles.listRow}>
                <Text style={[styles.listRowTitle, { flex: 1 }]}>{cat.categoria}</Text>
                <View style={styles.listRowMetrics}>
                  <Text style={styles.listRowValue}>{cat.unidades_vendidas} uds</Text>
                  <Text style={styles.listRowProfit}>+${cat.ganancia_bruta.toFixed(2)}</Text>
                </View>
              </View>
            ))}

            {tabRentabilidad === 'productos' && top10MasVendidos.map((item, index) => (
              <View key={item.producto} style={styles.listRow}>
                <View style={styles.rankBadgeSmall}><Text style={styles.rankTextSmall}>{index + 1}</Text></View>
                <View style={styles.listRowInfo}>
                  <Text style={styles.listRowTitle} numberOfLines={1}>{item.producto}</Text>
                  <Text style={styles.listRowSubtitle}>{item.categoria}</Text>
                </View>
                <View style={styles.listRowMetrics}>
                  <Text style={styles.listRowValue}>{item.unidades_vendidas} uds</Text>
                  <Text style={styles.listRowProfit}>+${item.ganancia_bruta.toFixed(2)}</Text>
                </View>
              </View>
            ))}

            {tabRentabilidad === 'menos' && top10MenosVendidos.map((item, index) => (
              <View key={item.producto} style={styles.listRow}>
                <View style={[styles.rankBadgeSmall, { backgroundColor: Colors.warningLight }]}><Text style={[styles.rankTextSmall, { color: Colors.warning }]}>{index + 1}</Text></View>
                <View style={styles.listRowInfo}>
                  <Text style={styles.listRowTitle} numberOfLines={1}>{item.producto}</Text>
                  <Text style={styles.listRowSubtitle}>{item.categoria} · Stock: {item.stock_actual}</Text>
                </View>
                <Text style={styles.listRowValue}>{item.unidades_vendidas} uds</Text>
              </View>
            ))}

            {tabRentabilidad === 'zombies' && productosSinVentas.map(item => (
              <View key={item.producto} style={styles.listRow}>
                <View style={styles.zombieIcon}><Text style={styles.zombieText}>Z</Text></View>
                <View style={styles.listRowInfo}>
                  <Text style={styles.listRowTitle} numberOfLines={1}>{item.producto}</Text>
                  <Text style={styles.listRowSubtitle}>{item.categoria} · Stock: {item.stock_actual}</Text>
                </View>
                <Text style={styles.listRowValue}>${item.valor_inventario.toFixed(2)}</Text>
              </View>
            ))}
          </View>

          {/* Alertas Tabs */}
          <View style={styles.sectionCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer} contentContainerStyle={styles.tabContainerContent}>
              {([['stock', 'Stock Bajo'], ['precio', 'Precio']] as [TabAlertas, string][]).map(([key, label]) => (
                <TouchableOpacity key={key} style={[styles.tab, tabAlertas === key && styles.tabActive]} onPress={() => setTabAlertas(key)}>
                  <Text style={[styles.tabText, tabAlertas === key && styles.tabTextActive]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {tabAlertas === 'stock' && reposicion.map((item: any) => (
              <View key={item.id} style={styles.alertRow}>
                <View style={styles.alertIcon}><Text style={styles.alertIconText}>!</Text></View>
                <View style={styles.alertInfo}>
                  <Text style={styles.alertTitle}>{item.producto}</Text>
                  <Text style={styles.alertSubtitle}>Stock: {item.stock_actual} / Mín: {item.stock_minimo}</Text>
                </View>
                <Text style={styles.alertBadge}>Faltan {item.faltante}</Text>
              </View>
            ))}

            {tabAlertas === 'precio' && (
              <Text style={styles.emptyText}>Alertas de precio próximamente.</Text>
            )}
          </View>

          {/* Historial de Márgenes */}
          {historialMargenes.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Historial de Márgenes</Text>
              {historialMargenes.slice(0, 5).map(hm => (
                <View key={hm.id} style={styles.marginHistoryRow}>
                  <View style={styles.marginHistoryInfo}>
                    <Text style={styles.marginHistoryProduct}>{hm.producto}</Text>
                    <Text style={styles.marginHistoryDate}>{hm.fecha}</Text>
                  </View>
                  <View style={styles.marginHistoryValues}>
                    <Text style={styles.marginHistoryOld}>{hm.margen_pct_antes}% → </Text>
                    <Text style={styles.marginHistoryNew}>{hm.margen_pct_despues}%</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Historial de Ajustes */}
          {ajustes.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Historial de Ajustes</Text>
              {ajustes.slice(0, 5).map(aj => (
                <View key={aj.id} style={styles.adjustmentRow}>
                  <View style={[styles.adjustmentBadge, { backgroundColor: aj.tipo === 'entrada' ? Colors.secondaryLight : Colors.dangerLight }]}>
                    <Text style={[styles.adjustmentBadgeText, { color: aj.tipo === 'entrada' ? Colors.secondary : Colors.danger }]}>
                      {aj.tipo === 'entrada' ? '+' : '-'}{aj.cantidad}
                    </Text>
                  </View>
                  <View style={styles.adjustmentInfo}>
                    <Text style={styles.adjustmentProduct}>{aj.producto}</Text>
                    <Text style={styles.adjustmentMotivo}>{aj.motivo}</Text>
                  </View>
                  <Text style={styles.adjustmentDate}>{aj.fecha}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Top Products List */}
          <View style={styles.listCard}>
            <Text style={styles.listTitle}>Top 10 Más Vendidos</Text>
            <FlatList
              data={top10MasVendidos}
              keyExtractor={(_, i) => `top-${i}`}
              scrollEnabled={false}
              ListEmptyComponent={<Text style={styles.emptyText}>Sin datos de ventas aún.</Text>}
              renderItem={({ item, index }) => (
                <View style={styles.listItem}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankText}>{index + 1}</Text>
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.producto}</Text>
                    <Text style={styles.itemCategory}>{item.categoria}</Text>
                  </View>
                  <View style={styles.itemMetrics}>
                    <Text style={styles.itemUnits}>{item.unidades_vendidas} uds</Text>
                    <Text style={styles.itemProfit}>+${item.ganancia_bruta.toFixed(2)}</Text>
                  </View>
                </View>
              )}
            />
          </View>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

function StatItem({ label, value, color, isNumber = false }: { label: string, value: number, color?: string, isNumber?: boolean }) {
  const displayValue = isNumber ? value : `$${value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  
  return (
    <View style={styles.statItem}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: color || Colors.textPrimary }]} numberOfLines={1}>{displayValue}</Text>
    </View>
  );
}

function KpiItem({ label, value, color, isNumber = false }: { label: string, value: number, color?: string, isNumber?: boolean }) {
  const displayValue = isNumber ? value : `$${value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  
  return (
    <View style={styles.kpiItem}>
      <Text style={styles.kpiItemLabel}>{label}</Text>
      <Text style={[styles.kpiItemValue, { color: color || Colors.primary }]} numberOfLines={1}>{displayValue}</Text>
    </View>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  card: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...shadows.card,
  },
  cardTitle: { ...Typography.headlineSm, color: Colors.white, fontWeight: '700', marginBottom: Spacing.md, opacity: 0.9 },
  grid: { gap: Spacing.md },
  statItem: { flex: 1 },
  statLabel: { fontSize: 10, fontWeight: '500' as const, color: Colors.white, marginBottom: 2, textTransform: 'uppercase', opacity: 0.7 },
  statValue: { fontSize: 20, fontWeight: '700' as const, lineHeight: 26 },
  divider: { height: 1, backgroundColor: Colors.white, marginVertical: Spacing.sm, opacity: 0.2 },
  row: { flexDirection: 'row', gap: Spacing.xl, paddingVertical: Spacing.sm },
  kpiCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  kpiSection: { marginBottom: Spacing.sm },
  kpiSectionTitle: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '700', marginBottom: Spacing.sm, textTransform: 'uppercase' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  kpiItem: { flex: 1, minWidth: '45%' },
  kpiItemLabel: { fontSize: 10, color: Colors.textMuted, marginBottom: 2 },
  kpiItemValue: { fontSize: 18, fontWeight: '700' },
  kpiDivider: { height: 1, backgroundColor: Colors.borderSubtle, marginVertical: Spacing.md },
  chartCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  chartHeader: { marginBottom: Spacing.md },
  chartTitle: { ...Typography.headlineSm, color: Colors.textPrimary, fontWeight: '700', marginBottom: Spacing.sm },
  periodSelector: { flexDirection: 'row', gap: Spacing.xs },
  periodBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceContainer,
  },
  periodBtnActive: { backgroundColor: Colors.primary },
  periodText: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '600' },
  periodTextActive: { color: Colors.white },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.lg, marginTop: Spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { ...Typography.labelSm, color: Colors.textMuted },
  listCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  listTitle: { ...Typography.headlineSm, color: Colors.textPrimary, fontWeight: '700', marginBottom: Spacing.md },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: { ...Typography.labelSm, color: Colors.primary, fontWeight: '700' },
  itemInfo: { flex: 1 },
  itemName: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  itemCategory: { ...Typography.labelSm, color: Colors.textMuted },
  itemMetrics: { alignItems: 'flex-end' },
  itemUnits: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '500' },
  itemProfit: { ...Typography.labelSm, color: Colors.secondary, fontWeight: '700' },
  chartLabelText: { color: Colors.textMuted, fontSize: 9 },
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  sectionTitle: { ...Typography.headlineSm, color: Colors.textPrimary, fontWeight: '700', marginBottom: Spacing.md },
  subSections: { flexDirection: 'row', gap: Spacing.lg },
  subSection: { flex: 1 },
  subSectionTitle: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '600', marginBottom: Spacing.sm },
  paymentDetails: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.md },
  paymentDetail: { alignItems: 'center' },
  paymentDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 4 },
  paymentLabel: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '600' },
  paymentValue: { ...Typography.bodyMd, fontWeight: '700', color: Colors.textPrimary },
  paymentTicket: { ...Typography.labelXs, color: Colors.textMuted },
  pieContainer: { alignItems: 'center', marginVertical: Spacing.sm },
  centerLabel: { justifyContent: 'center', alignItems: 'center' },
  centerLabelValue: { ...Typography.headlineSm, color: Colors.textPrimary, fontWeight: '700' },
  centerLabelText: { ...Typography.labelSm, color: Colors.textMuted },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  categoryInfo: { flex: 1 },
  categoryName: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  categoryTransactions: { ...Typography.labelSm, color: Colors.textMuted },
  categoryMetrics: { alignItems: 'flex-end' },
  categoryRevenue: { ...Typography.bodyMd, fontWeight: '700', color: Colors.textPrimary },
  categoryMargin: { ...Typography.labelSm, color: Colors.secondary, fontWeight: '600' },
  tabContainer: { marginBottom: Spacing.md },
  tabContainerContent: { gap: Spacing.xs },
  tab: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceContainer },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '600' },
  tabTextActive: { color: Colors.white },
  listRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  listRowInfo: { flex: 1 },
  listRowTitle: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  listRowSubtitle: { ...Typography.labelSm, color: Colors.textMuted },
  listRowMetrics: { alignItems: 'flex-end' },
  listRowValue: { ...Typography.labelSm, color: Colors.textMuted, fontWeight: '500' },
  listRowProfit: { ...Typography.labelSm, color: Colors.secondary, fontWeight: '700' },
  rankBadgeSmall: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  rankTextSmall: { ...Typography.labelXs, color: Colors.primary, fontWeight: '700' },
  zombieIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.dangerLight, justifyContent: 'center', alignItems: 'center' },
  zombieText: { ...Typography.labelXs, color: Colors.danger, fontWeight: '700' },
  alertRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  alertIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.dangerLight, justifyContent: 'center', alignItems: 'center' },
  alertIconText: { ...Typography.bodyMd, color: Colors.danger, fontWeight: '700' },
  alertInfo: { flex: 1 },
  alertTitle: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  alertSubtitle: { ...Typography.labelSm, color: Colors.textMuted },
  alertBadge: { ...Typography.labelSm, color: Colors.danger, fontWeight: '700', backgroundColor: Colors.dangerLight, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
  marginHistoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  marginHistoryInfo: { flex: 1 },
  marginHistoryProduct: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  marginHistoryDate: { ...Typography.labelSm, color: Colors.textMuted },
  marginHistoryValues: { flexDirection: 'row', alignItems: 'center' },
  marginHistoryOld: { ...Typography.labelSm, color: Colors.textMuted },
  marginHistoryNew: { ...Typography.labelSm, color: Colors.secondary, fontWeight: '700' },
  adjustmentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  adjustmentBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  adjustmentBadgeText: { ...Typography.labelSm, fontWeight: '700' },
  adjustmentInfo: { flex: 1 },
  adjustmentProduct: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  adjustmentMotivo: { ...Typography.labelSm, color: Colors.textMuted },
  adjustmentDate: { ...Typography.labelSm, color: Colors.textMuted },
  emptyText: { color: Colors.textMuted, textAlign: 'center', paddingVertical: Spacing.xl },
});
