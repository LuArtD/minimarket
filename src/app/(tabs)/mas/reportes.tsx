import { useDashboardVM } from '@/viewmodels/useDashboardVM';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

type TabType = 'diario' | 'semanal' | 'mensual' | 'dia-semana' | 'hora-pico' | 'categoria' | 'pago' | 'ganancia';

const TABS: { id: TabType; label: string }[] = [
  { id: 'diario', label: 'Diario' },
  { id: 'semanal', label: 'Semanal' },
  { id: 'mensual', label: 'Mensual' },
  { id: 'dia-semana', label: 'Día' },
  { id: 'hora-pico', label: 'Hora' },
  { id: 'categoria', label: 'Categoría' },
  { id: 'pago', label: 'Pago' },
  { id: 'ganancia', label: 'Ganancia' },
];

export default function ReportesScreen() {
  const {
    kpiDiario, kpiSemanal, kpiMensual, kpiDiaSemana, kpiHoraPico,
    kpiPorCategoria, kpiMetodoPago, gananciaPorVenta,
    loading, error,
    fetchKpiDiario, fetchKpiSemanal, fetchKpiMensual, fetchKpiDiaSemana,
    fetchKpiHoraPico, fetchKpiPorCategoria, fetchKpiMetodoPago, fetchGananciaPorVenta,
  } = useDashboardVM();

  const isFocused = useIsFocused();
  const [activeTab, setActiveTab] = useState<TabType>('diario');

  useEffect(() => {
    if (!isFocused) return;
    fetchKpiDiario(); fetchKpiSemanal(); fetchKpiMensual();
    fetchKpiDiaSemana(); fetchKpiHoraPico(); fetchKpiPorCategoria();
    fetchKpiMetodoPago(); fetchGananciaPorVenta();
  }, [isFocused]);

  if (loading) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  const StatsRow = ({ stats }: { stats: { label: string; value: string; highlight?: boolean }[] }) => (
    <View style={styles.statsRow}>
      {stats.map((s, i) => (
        <View key={i} style={styles.stat}>
          <Text style={styles.statLabel}>{s.label}</Text>
          <Text style={[styles.statValue, s.highlight && styles.ganancia]}>{s.value}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <SafeScreen edges={['bottom']}>
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarContent}>
          {TABS.map((tab) => (
            <TouchableOpacity key={tab.id} onPress={() => setActiveTab(tab.id)} style={[styles.tab, activeTab === tab.id && styles.tabActive]}>
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {activeTab === 'diario' && (
        <FlatList data={kpiDiario} keyExtractor={(_, i) => `kd-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos diarios.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.dia}</Text>
              <Text style={styles.cardSubtitle}>{item.num_ventas} ventas</Text>
            </View>
            <StatsRow stats={[
              { label: 'Ingresos', value: `$${item.ingresos?.toFixed(2)}` },
              { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true },
            ]} />
          </View>
        )} />
      )}

      {activeTab === 'semanal' && (
        <FlatList data={kpiSemanal} keyExtractor={(_, i) => `ks-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos semanales.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Semana {item.semana}</Text>
            <StatsRow stats={[
              { label: 'Ventas', value: String(item.num_ventas) },
              { label: 'Ingresos', value: `$${item.ingresos?.toFixed(2)}` },
              { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true },
            ]} />
            <Text style={styles.subInfo}>Ticket promedio: ${item.ticket_promedio?.toFixed(2)}</Text>
          </View>
        )} />
      )}

      {activeTab === 'mensual' && (
        <FlatList data={kpiMensual} keyExtractor={(_, i) => `km-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos mensuales.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.mes}</Text>
            <StatsRow stats={[
              { label: 'Ventas', value: String(item.num_ventas) },
              { label: 'Ingresos', value: `$${item.ingresos?.toFixed(2)}` },
              { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true },
            ]} />
            <StatsRow stats={[
              { label: 'Efectivo', value: `$${item.total_efectivo?.toFixed(2)}` },
              { label: 'Tarjeta', value: `$${item.total_tarjeta?.toFixed(2)}` },
              { label: 'Transfer.', value: `$${item.total_transferencia?.toFixed(2)}` },
            ]} />
          </View>
        )} />
      )}

      {activeTab === 'dia-semana' && (
        <FlatList data={kpiDiaSemana} keyExtractor={(_, i) => `ds-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.dia_semana}</Text>
            <StatsRow stats={[
              { label: 'Ventas', value: String(item.num_ventas) },
              { label: 'Ingresos', value: `$${item.ingresos_total?.toFixed(2)}` },
              { label: 'Ganancia', value: `$${item.ganancia_total?.toFixed(2)}`, highlight: true },
            ]} />
            <Text style={styles.subInfo}>Ticket promedio: ${item.ticket_promedio?.toFixed(2)}</Text>
          </View>
        )} />
      )}

      {activeTab === 'hora-pico' && (
        <FlatList data={kpiHoraPico} keyExtractor={(_, i) => `hp-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.hora}:00 hrs</Text>
            <StatsRow stats={[
              { label: 'Ventas', value: String(item.num_ventas) },
              { label: 'Ingresos', value: `$${item.ingresos?.toFixed(2)}` },
              { label: 'Ticket prom.', value: `$${item.ticket_promedio?.toFixed(2)}` },
            ]} />
          </View>
        )} />
      )}

      {activeTab === 'categoria' && (
        <FlatList data={kpiPorCategoria} keyExtractor={(_, i) => `cat-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.categoria}</Text>
            <StatsRow stats={[
              { label: 'Transacciones', value: String(item.num_transacciones) },
              { label: 'Unidades', value: String(item.unidades_vendidas) },
              { label: 'Margen', value: `${item.margen_pct}%` },
            ]} />
            <StatsRow stats={[
              { label: 'Ingresos', value: `$${item.ingresos?.toFixed(2)}` },
              { label: 'Costos', value: `$${item.costos?.toFixed(2)}` },
              { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true },
            ]} />
          </View>
        )} />
      )}

      {activeTab === 'pago' && (
        <FlatList data={kpiMetodoPago} keyExtractor={(_, i) => `mp-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.metodo_pago.charAt(0).toUpperCase() + item.metodo_pago.slice(1)}</Text>
            <StatsRow stats={[
              { label: 'Ventas', value: String(item.num_ventas) },
              { label: 'Total', value: `$${item.total_cobrado?.toFixed(2)}` },
              { label: 'Ticket prom.', value: `$${item.ticket_promedio?.toFixed(2)}` },
            ]} />
          </View>
        )} />
      )}

      {activeTab === 'ganancia' && (
        <FlatList data={gananciaPorVenta} keyExtractor={(_, i) => `gv-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Sin datos.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Venta #{item.venta_id}</Text>
              <Text style={styles.fecha}>{item.fecha?.substring(0, 16)}</Text>
            </View>
            <Text style={styles.cardSubtitle}>{item.metodo_pago}</Text>
            <StatsRow stats={[
              { label: 'Ingreso', value: `$${item.ingreso?.toFixed(2)}` },
              { label: 'Costo', value: `$${item.costo?.toFixed(2)}` },
              { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true },
            ]} />
            <Text style={styles.subInfo}>Margen: {item.margen_pct}%</Text>
          </View>
        )} />
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  tabBar: { height: 48, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  tabBarContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, height: 48 },
  tab: { paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, marginRight: Spacing.sm, backgroundColor: Colors.cardBg, height: 32, justifyContent: 'center' },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.labelSm, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.onPrimary },
  card: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, marginBottom: Spacing.sm, marginHorizontal: Spacing.lg, marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  cardTitle: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary },
  cardSubtitle: { ...Typography.bodySm, color: Colors.textSecondary },
  fecha: { ...Typography.bodySm, color: Colors.textMuted },
  statsRow: { flexDirection: 'row', marginTop: Spacing.xs },
  stat: { flex: 1 },
  statLabel: { ...Typography.labelSm, color: Colors.textMuted },
  statValue: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  ganancia: { color: Colors.secondary },
  subInfo: { ...Typography.bodySm, color: Colors.textSecondary, marginTop: Spacing.sm },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, marginHorizontal: Spacing.lg },
});
