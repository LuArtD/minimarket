import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useIsFocused } from '@react-navigation/native';
import { useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

export default function HistorialMargenesScreen() {
  const { historialMargenes, loading, error, fetchAllHistorialMargenes } = useProductosVM();
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;
    fetchAllHistorialMargenes();
  }, [isFocused]);

  if (loading) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen style={styles.container}>
      <FlatList
        data={historialMargenes}
        keyExtractor={(item) => `hm-${item.id}`}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay cambios de margen registrados.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.producto}>{item.producto}</Text>
              <Text style={styles.fecha}>{item.fecha?.substring(0, 16)}</Text>
            </View>
            <Text style={styles.categoria}>{item.categoria}</Text>

            <View style={styles.comparisonRow}>
              <View style={styles.comparisonCol}>
                <Text style={styles.comparisonLabel}>Margen anterior</Text>
                <Text style={styles.comparisonValue}>{item.margen_pct_antes}%</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
              <View style={styles.comparisonCol}>
                <Text style={styles.comparisonLabel}>Margen nuevo</Text>
                <Text style={[styles.comparisonValue, styles.highlight]}>{item.margen_pct_despues}%</Text>
              </View>
            </View>

            <View style={styles.comparisonRow}>
              <View style={styles.comparisonCol}>
                <Text style={styles.comparisonLabel}>Precio anterior</Text>
                <Text style={styles.comparisonValue}>${item.precio_antes?.toFixed(2)}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
              <View style={styles.comparisonCol}>
                <Text style={styles.comparisonLabel}>Precio nuevo</Text>
                <Text style={[styles.comparisonValue, styles.highlight]}>${item.precio_despues?.toFixed(2)}</Text>
              </View>
            </View>

            {item.diferencia_precio !== 0 && (
              <Text style={[styles.diferencia, item.diferencia_precio > 0 ? styles.subida : styles.bajada]}>
                {item.diferencia_precio > 0 ? '+' : ''}{item.diferencia_precio?.toFixed(2)}
              </Text>
            )}

            {item.motivo && item.motivo !== '(sin motivo)' && (
              <Text style={styles.motivo}>Motivo: {item.motivo}</Text>
            )}
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.cardGap }} />}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, backgroundColor: Colors.background },
  card: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  producto: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary },
  fecha: { ...Typography.bodySm, color: Colors.textMuted },
  categoria: { ...Typography.bodyMd, color: Colors.textSecondary, marginBottom: Spacing.md },
  comparisonRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  comparisonCol: { flex: 1 },
  comparisonLabel: { ...Typography.labelSm, color: Colors.textMuted, marginBottom: Spacing.xs },
  comparisonValue: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  highlight: { color: Colors.primary },
  arrow: { fontSize: 18, color: Colors.textMuted, marginHorizontal: Spacing.md },
  diferencia: { ...Typography.bodyMd, fontWeight: '700', marginTop: Spacing.xs },
  subida: { color: Colors.secondary },
  bajada: { color: Colors.danger },
  motivo: { ...Typography.bodySm, color: Colors.textSecondary, marginTop: Spacing.sm, fontStyle: 'italic' },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, fontSize: 14 },
});
