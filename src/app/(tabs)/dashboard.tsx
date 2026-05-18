import { useDashboardVM } from '@/viewmodels/useDashboardVM';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

export default function DashboardScreen() {
  const { items, kpiDiario, loading, error, fetchDashboard, fetchKpiDiario } = useDashboardVM();
  const router = useRouter();
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;
    fetchDashboard();
    fetchKpiDiario();
  }, [isFocused]);

  if (loading) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Title */}
          <Text style={styles.sectionTitle}>Resumen del día</Text>

          {/* KPI Grid */}
          <View style={styles.kpiGrid}>
            {items.slice(0, 4).map((item) => {
              const isDanger = item.kpi.toLowerCase().includes('reponer') || item.kpi.toLowerCase().includes('bajo');
              const isSuccess = item.kpi.toLowerCase().includes('ganancia');
              const valueColor = isDanger ? Colors.danger : isSuccess ? Colors.secondary : Colors.primary;
              return (
                <View key={item.kpi} style={styles.kpiCard}>
                  <Text style={styles.kpiLabel} numberOfLines={1}>{item.kpi.toUpperCase()}</Text>
                  <Text style={[styles.kpiValue, { color: valueColor }]} numberOfLines={1}>{item.valor}</Text>
                </View>
              );
            })}
          </View>

          {/* Additional KPIs */}
          {items.length > 4 && (
            <View style={styles.kpiGrid}>
              {items.slice(4).map((item) => {
                const isSuccess = item.kpi.toLowerCase().includes('ganancia');
                const valueColor = isSuccess ? Colors.secondary : Colors.textPrimary;
                return (
                  <View key={item.kpi} style={styles.kpiCard}>
                    <Text style={styles.kpiLabel} numberOfLines={1}>{item.kpi.toUpperCase()}</Text>
                    <Text style={[styles.kpiValueSmall, { color: valueColor }]} numberOfLines={1}>{item.valor}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* Quick Access */}
          <View style={styles.quickAccess}>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/inventario/reposicion' as any)}
              style={styles.quickAccessBtn}
            >
              <View style={[styles.quickAccessIconBg, { backgroundColor: Colors.dangerLight }]}>
                <MaterialIcons name="inventory-2" size={20} color={Colors.danger} />
              </View>
              <Text style={styles.quickAccessLabel}>Ver productos a reponer</Text>
              <MaterialIcons name="chevron-right" size={20} color={Colors.outline} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/inventario' as any)}
              style={styles.quickAccessBtn}
            >
              <View style={[styles.quickAccessIconBg, { backgroundColor: Colors.warningLight }]}>
                <MaterialIcons name="notification-important" size={20} color={Colors.tertiary} />
              </View>
              <Text style={styles.quickAccessLabel}>Ver alertas de precio</Text>
              <MaterialIcons name="chevron-right" size={20} color={Colors.outline} />
            </TouchableOpacity>
          </View>

          {/* KPI Diario */}
          <View style={styles.diarioCard}>
            <View style={styles.diarioHeader}>
              <Text style={styles.diarioHeaderTitle}>KPI Diario</Text>
              <Text style={styles.diarioHeaderBadge}>HISTORIAL</Text>
            </View>
            <FlatList
              data={kpiDiario}
              keyExtractor={(_, i) => `kpi-diario-${i}`}
              scrollEnabled={false}
              ListEmptyComponent={<Text style={styles.emptyText}>Sin datos diarios.</Text>}
              renderItem={({ item }) => (
                <View style={styles.diarioItem}>
                  <View>
                    <Text style={styles.diarioItemTitle}>{item.dia}</Text>
                    <Text style={styles.diarioItemSubtitle}>{item.num_ventas} ventas concretadas</Text>
                  </View>
                  <View style={styles.diarioItemRight}>
                    <Text style={styles.diarioItemValue}>${item.ingresos?.toFixed(2)}</Text>
                    <View style={[styles.diarioItemBadge, { backgroundColor: Colors.secondaryLight }]}>
                      <Text style={[styles.diarioItemBadgeText, { color: Colors.secondary }]}>+12%</Text>
                    </View>
                  </View>
                </View>
              )}
              ItemSeparatorComponent={() => <View style={styles.divider} />}
            />
          </View>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.xl, paddingBottom: Spacing.xxl },
  sectionTitle: { ...Typography.headlineMd, color: Colors.textPrimary, fontWeight: '700', marginBottom: Spacing.sectionMargin },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.cardGap, marginBottom: Spacing.sectionMargin },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    ...shadows.card,
  },
  kpiLabel: { ...Typography.labelSm, color: Colors.textMuted, marginBottom: Spacing.xs, textTransform: 'uppercase' },
  kpiValue: { ...Typography.kpiValue },
  kpiValueSmall: { ...Typography.bodyLg, fontWeight: '700' },
  quickAccess: { flexDirection: 'column', gap: Spacing.cardGap, marginBottom: Spacing.sectionMargin },
  quickAccessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  quickAccessIconBg: { padding: Spacing.sm, borderRadius: BorderRadius.lg },
  quickAccessLabel: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary, flex: 1 },
  diarioCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    overflow: 'hidden',
    ...shadows.card,
  },
  diarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  diarioHeaderTitle: { ...Typography.headlineSm, color: Colors.textPrimary },
  diarioHeaderBadge: { ...Typography.labelSm, color: Colors.primary, textTransform: 'uppercase' },
  diarioItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  diarioItemTitle: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  diarioItemSubtitle: { ...Typography.labelSm, color: Colors.textMuted, marginTop: Spacing.xs },
  diarioItemRight: { alignItems: 'flex-end' },
  diarioItemValue: { ...Typography.labelSm, fontWeight: '700', color: Colors.textPrimary },
  diarioItemBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full, marginTop: Spacing.xs },
  diarioItemBadgeText: { ...Typography.labelXs },
  divider: { height: 1, backgroundColor: Colors.borderSubtle, marginHorizontal: Spacing.lg },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, marginHorizontal: Spacing.lg },
});
