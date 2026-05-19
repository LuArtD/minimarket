import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeScreen } from '@/components/SafeScreen';
import { BorderRadius, Colors, Spacing } from '@/theme';

export default function ReposicionScreen() {
  const router = useRouter();
  const { reposicion, loading, error, fetchReposition } = useProductosVM();
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetchReposition();
  }, []);

  const productosFiltrados = reposicion.filter((item: any) =>
    item.producto?.toLowerCase().includes(busqueda.toLowerCase()) ||
    item.categoria?.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (loading) return <ActivityIndicator style={styles.loading} size="large" />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen style={styles.container}>
      <TextInput
        placeholder="Buscar producto o categoría..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={styles.searchInput}
      />

      <FlatList
        data={productosFiltrados}
        keyExtractor={(item: any) => `reposicion-${item.id}`}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No hay productos que necesiten reposición.
          </Text>
        }
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() => router.push(`/(tabs)/inventario/${item.id}` as any)}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.producto}</Text>
              <View style={styles.cardHeaderRight}>
                <Text style={styles.cardCategoria}>{item.categoria}</Text>
                <Text style={styles.cardFaltante}>Faltante: {item.faltante}</Text>
              </View>
            </View>
            <Text style={styles.cardStock}>
              Stock actual: {item.stock_actual} · Mínimo: {item.stock_minimo}
            </Text>
          </TouchableOpacity>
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
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  emptyText: {
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
  card: {
    padding: Spacing.lg - 2,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.cardBg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  cardTitle: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  cardHeaderRight: {
    alignItems: 'flex-end',
  },
  cardCategoria: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  cardFaltante: {
    color: Colors.danger,
    fontWeight: 'bold',
  },
  cardStock: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
});
