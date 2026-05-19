import { useComprasVM } from '@/viewmodels/useComprasVM';
import { useProveedoresVM } from '@/viewmodels/useProveedoresVM';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeScreen } from '@/components/SafeScreen';
import { BorderRadius, Colors, Spacing, Typography } from '@/theme';

export default function ComprasScreen() {
  const router = useRouter();
  const { items: compras, loading, error, fetchAll } = useComprasVM();
  const { items: proveedores, fetchAll: fetchProveedores } = useProveedoresVM();

  useEffect(() => {
    fetchAll();
    fetchProveedores();
  }, []);

  const getProveedorNombre = (id: number) =>
    proveedores.find((proveedor) => proveedor.id === id)?.nombre ?? `Proveedor #${id}`;

  if (loading) return <ActivityIndicator style={styles.loading} size="large" />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen style={styles.container}>
      <TouchableOpacity
        onPress={() => router.push('/(tabs)/compras/nueva' as any)}
        style={styles.newButton}
      >
        <Text style={styles.newButtonText}>
          + Nueva compra
        </Text>
      </TouchableOpacity>

      <FlatList
        data={compras}
        keyExtractor={(item) => `compra-${item.id}`}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No hay compras registradas.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Compra #{item.id}</Text>
            <Text style={styles.cardDetail}>
              Fecha: {item.fecha?.substring(0, 10)}
            </Text>
            <Text style={styles.cardDetail}>
              Proveedor: {getProveedorNombre(item.proveedor_id)}
            </Text>
            <Text style={styles.cardTotal}>
              Total: ${item.total?.toFixed(2) ?? '0.00'}
            </Text>
          </View>
        )}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
  },
  loading: {
    flex: 1,
  },
  errorText: {
    padding: Spacing.lg,
    color: Colors.danger,
  },
  newButton: {
    backgroundColor: Colors.primaryContainer,
    padding: Spacing.lg - 2,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  newButtonText: {
    color: Colors.onPrimary,
    textAlign: 'center',
    ...Typography.button,
  },
  emptyText: {
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
  card: {
    padding: Spacing.lg - 2,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    marginBottom: Spacing.md,
    backgroundColor: Colors.cardBg,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  cardDetail: {
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  cardTotal: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
  },
});
