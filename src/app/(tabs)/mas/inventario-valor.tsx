import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

type TabType = 'valor' | 'capital';
const TABS: { id: TabType; label: string }[] = [
  { id: 'valor', label: 'Valor inventario' },
  { id: 'capital', label: 'Capital inmovilizado' },
];

export default function InventarioValorScreen() {
  const { valorInventario, capitalInmovilizado, loading, error, fetchValorInventario, fetchCapitalInmovilizado } = useProductosVM();
  const isFocused = useIsFocused();
  const [activeTab, setActiveTab] = useState<TabType>('valor');

  useEffect(() => { if (!isFocused) return; fetchValorInventario(); fetchCapitalInmovilizado(); }, [isFocused]);

  const totalValorCosto = valorInventario.reduce((sum, i) => sum + (i.valor_a_costo || 0), 0);
  const totalValorVenta = valorInventario.reduce((sum, i) => sum + (i.valor_a_venta || 0), 0);
  const totalCapital = capitalInmovilizado.reduce((sum, i) => sum + (i.capital_inmovilizado || 0), 0);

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

      <View style={styles.summary}>
        {activeTab === 'valor' ? (<>
          <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Valor a costo</Text><Text style={styles.summaryValue}>${totalValorCosto.toFixed(2)}</Text></View>
          <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Valor a venta</Text><Text style={[styles.summaryValue, styles.ganancia]}>${totalValorVenta.toFixed(2)}</Text></View>
          <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Ganancia pot.</Text><Text style={[styles.summaryValue, styles.ganancia]}>${(totalValorVenta - totalValorCosto).toFixed(2)}</Text></View>
        </>) : (<>
          <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Capital inmov.</Text><Text style={styles.summaryValue}>${totalCapital.toFixed(2)}</Text></View>
          <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Con stock</Text><Text style={styles.summaryValue}>{capitalInmovilizado.length}</Text></View>
        </>)}
      </View>

      {activeTab === 'valor' && (<FlatList data={valorInventario} keyExtractor={(_, i) => `vi-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay productos en inventario.</Text>} renderItem={({ item }) => (
        <View style={styles.card}><Text style={styles.cardTitle}>{item.producto}</Text><Text style={styles.cardSubtitle}>{item.categoria}</Text>
          <StatsRow stats={[{ label: 'Stock', value: String(item.stock_actual) }, { label: 'Costo prom.', value: `$${item.costo_promedio?.toFixed(4)}` }, { label: 'Precio', value: `$${item.precio_venta?.toFixed(2)}` }]} />
          <StatsRow stats={[{ label: 'Valor costo', value: `$${item.valor_a_costo?.toFixed(2)}` }, { label: 'Valor venta', value: `$${item.valor_a_venta?.toFixed(2)}` }, { label: 'Ganancia pot.', value: `$${item.ganancia_potencial?.toFixed(2)}`, highlight: true }]} />
        </View>)} />)}

      {activeTab === 'capital' && (<FlatList data={capitalInmovilizado} keyExtractor={(_, i) => `ci-${i}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay capital inmovilizado.</Text>} renderItem={({ item }) => (
        <View style={styles.card}><Text style={styles.cardTitle}>{item.producto}</Text><Text style={styles.cardSubtitle}>{item.categoria}</Text>
          <StatsRow stats={[{ label: 'Lotes activos', value: String(item.lotes_activos) }, { label: 'Unidades', value: String(item.unidades_sin_vender) }]} />
          <StatsRow stats={[{ label: 'Capital', value: `$${item.capital_inmovilizado?.toFixed(2)}` }, { label: 'Valor potencial', value: `$${item.valor_potencial_venta?.toFixed(2)}`, highlight: true }]} />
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
  summary: { flexDirection: 'row', padding: Spacing.md, backgroundColor: Colors.primaryLight, borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { ...Typography.labelSm, color: Colors.textSecondary },
  summaryValue: { ...Typography.headlineSm, fontWeight: '700', color: Colors.textPrimary },
  ganancia: { color: Colors.secondary },
  card: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, marginBottom: Spacing.sm, marginHorizontal: Spacing.lg, marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  cardTitle: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary },
  cardSubtitle: { ...Typography.bodySm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  statsRow: { flexDirection: 'row', marginTop: Spacing.xs },
  stat: { flex: 1 },
  statLabel: { ...Typography.labelSm, color: Colors.textMuted },
  statValue: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, marginHorizontal: Spacing.lg },
});
