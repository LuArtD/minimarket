import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

type TabType = 'margenes' | 'mas-vendidos' | 'menos-vendidos' | 'sin-ventas';
const TABS: { id: TabType; label: string }[] = [
  { id: 'margenes', label: 'Márgenes' },
  { id: 'mas-vendidos', label: 'Más vendidos' },
  { id: 'menos-vendidos', label: 'Menos vendidos' },
  { id: 'sin-ventas', label: 'Sin ventas' },
];

export default function MargenesScreen() {
  const { kpiMargenProducto, top10MasVendidos, top10MenosVendidos, productosSinVentas, loading, error, fetchKpiMargenProducto, fetchTop10MasVendidos, fetchTop10MenosVendidos, fetchProductosSinVentas } = useProductosVM();
  const isFocused = useIsFocused();
  const [activeTab, setActiveTab] = useState<TabType>('margenes');

  useEffect(() => { if (!isFocused) return; fetchKpiMargenProducto(); fetchTop10MasVendidos(); fetchTop10MenosVendidos(); fetchProductosSinVentas(); }, [isFocused]);

  if (loading) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  const StatsRow = ({ stats }: { stats: { label: string; value: string; highlight?: boolean }[] }) => (
    <View style={styles.statsRow}>{stats.map((s, i) => (<View key={i} style={styles.stat}><Text style={styles.statLabel}>{s.label}</Text><Text style={[styles.statValue, s.highlight && styles.ganancia]}>{s.value}</Text></View>))}</View>
  );

  return (
    <SafeScreen edges={['bottom']}>
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarContent}>
          {TABS.map((tab) => (<TouchableOpacity key={tab.id} onPress={() => setActiveTab(tab.id)} style={[styles.tab, activeTab === tab.id && styles.tabActive]}><Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text></TouchableOpacity>))}
        </ScrollView>
      </View>

      {activeTab === 'margenes' && (<FlatList data={kpiMargenProducto} keyExtractor={(item) => `mp-${item.producto_id}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay datos de márgenes.</Text>} renderItem={({ item }) => (
        <View style={styles.card}><Text style={styles.cardTitle}>{item.producto}</Text><Text style={styles.cardSubtitle}>{item.categoria}</Text>
          <StatsRow stats={[{ label: 'Ventas', value: String(item.num_ventas) }, { label: 'Unidades', value: String(item.unidades_vendidas) }, { label: 'Margen', value: `${item.margen_pct}%` }]} />
          <StatsRow stats={[{ label: 'Ingresos', value: `$${item.ingresos_total?.toFixed(2)}` }, { label: 'Costos', value: `$${item.costo_total?.toFixed(2)}` }, { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true }]} />
        </View>)} />)}

      {activeTab === 'mas-vendidos' && (<FlatList data={top10MasVendidos} keyExtractor={(item, i) => `top-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay datos de ventas.</Text>} renderItem={({ item, index }) => (
        <View style={styles.card}><View style={styles.cardHeader}><View style={styles.rankBadge}><Text style={styles.rankText}>#{index + 1}</Text></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>{item.producto}</Text><Text style={styles.cardSubtitle}>{item.categoria}</Text></View></View>
          <StatsRow stats={[{ label: 'Unidades', value: String(item.unidades_vendidas) }, { label: 'Ingresos', value: `$${item.ingresos?.toFixed(2)}` }, { label: 'Ganancia', value: `$${item.ganancia_bruta?.toFixed(2)}`, highlight: true }]} />
        </View>)} />)}

      {activeTab === 'menos-vendidos' && (<FlatList data={top10MenosVendidos} keyExtractor={(item, i) => `bottom-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay datos.</Text>} renderItem={({ item, index }) => (
        <View style={styles.card}><View style={styles.cardHeader}><View style={[styles.rankBadge, styles.rankBadgeLow]}><Text style={styles.rankText}>#{index + 1}</Text></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>{item.producto}</Text><Text style={styles.cardSubtitle}>{item.categoria}</Text></View></View>
          <StatsRow stats={[{ label: 'Vendidas', value: String(item.unidades_vendidas) }, { label: 'Stock', value: String(item.stock_actual) }]} />
        </View>)} />)}

      {activeTab === 'sin-ventas' && (<FlatList data={productosSinVentas} keyExtractor={(item, i) => `sin-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>Todos los productos tienen ventas.</Text>} renderItem={({ item }) => (
        <View style={styles.card}><Text style={styles.cardTitle}>{item.producto}</Text><Text style={styles.cardSubtitle}>{item.categoria}</Text>
          <StatsRow stats={[{ label: 'Stock', value: String(item.stock_actual) }, { label: 'Precio', value: `$${item.precio_venta?.toFixed(2)}` }, { label: 'Valor', value: `$${item.valor_inventario?.toFixed(2)}` }]} />
        </View>)} />)}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  tabBar: { height: 48, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  tabBarContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, height: 48 },
  tab: { paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, marginRight: Spacing.sm, backgroundColor: Colors.cardBg, height: 32, justifyContent: 'center' },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.bodySm, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.onPrimary },
  card: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, marginBottom: Spacing.sm, marginHorizontal: Spacing.lg, marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  cardTitle: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary },
  cardSubtitle: { ...Typography.bodySm, color: Colors.textSecondary },
  rankBadge: { width: 32, height: 32, borderRadius: BorderRadius.full, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  rankBadgeLow: { backgroundColor: Colors.tertiaryContainer },
  rankText: { color: Colors.onPrimary, fontWeight: '700', fontSize: 12 },
  statsRow: { flexDirection: 'row', marginTop: Spacing.xs },
  stat: { flex: 1 },
  statLabel: { ...Typography.labelSm, color: Colors.textMuted },
  statValue: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  ganancia: { color: Colors.secondary },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, marginHorizontal: Spacing.lg },
});
