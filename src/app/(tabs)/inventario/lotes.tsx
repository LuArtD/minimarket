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

export default function LotesScreen() {
  const router = useRouter();
  const { items: productos, fetchAll, loading, error, lotes, fetchLotesDisponibles } = useProductosVM();

  const [productoSeleccionado, setProductoSeleccionado] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    if (productoSeleccionado) {
      fetchLotesDisponibles(productoSeleccionado);
    }
  }, [productoSeleccionado]);

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) && p.activo === 1
  );

  const productoActual = productos.find((p) => p.id === productoSeleccionado);

  if (loading) return <ActivityIndicator style={styles.loading} size="large" />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen style={styles.container}>

      {/* Selector de producto */}
      <Text style={styles.sectionTitle}>Seleccioná un producto</Text>
      <TextInput
        placeholder="Buscar producto..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={styles.searchInput}
      />
      <FlatList
        data={productosFiltrados}
        keyExtractor={(item) => `sel-${item.id}`}
        style={styles.productList}
        ListEmptyComponent={<Text style={styles.emptyText}>Sin productos.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              setProductoSeleccionado(item.id);
              setBusqueda(item.nombre);
            }}
            style={[
              styles.productItem,
              productoSeleccionado === item.id && styles.productItemSelected,
            ]}
          >
            <Text style={[styles.productName, productoSeleccionado === item.id && styles.productNameSelected]}>
              {item.nombre}
            </Text>
            <Text style={styles.productStock}>Stock: {item.stock_actual}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Lotes del producto seleccionado */}
      {productoActual && (
        <>
          <View style={styles.productHeader}>
            <Text style={styles.productHeaderTitle}>{productoActual.nombre}</Text>
            <TouchableOpacity
              onPress={() => router.push(`/(tabs)/inventario/${productoActual.id}` as any)}
              style={styles.detailButton}
            >
              <Text style={styles.detailButtonText}>Ver detalle →</Text>
            </TouchableOpacity>
          </View>

          {lotes.length === 0 ? (
            <Text style={styles.emptyText}>Sin lotes disponibles para este producto.</Text>
          ) : (
            <FlatList
              data={lotes}
              keyExtractor={(item) => `lote-${item.lote_id}`}
              scrollEnabled={false}
              renderItem={({ item, index }) => {
                const pctVendido = item.cantidad_original > 0
                  ? ((item.cantidad_original - item.cantidad_restante) / item.cantidad_original * 100).toFixed(0)
                  : '0';
                const estado = item.cantidad_restante === 0
                  ? 'AGOTADO'
                  : parseFloat(pctVendido) >= 50
                  ? 'EN CURSO'
                  : 'LENTO';
                const colorEstado =
                  estado === 'AGOTADO' ? Colors.danger :
                  estado === 'EN CURSO' ? Colors.secondary : Colors.warning;

                return (
                  <View style={[
                    styles.loteCard,
                    index === 0 && styles.loteCardActive,
                  ]}>
                    <View style={styles.loteHeader}>
                      <Text style={styles.loteTitle}>
                        {index === 0 ? '🔵 Lote FIFO activo' : `Lote #${item.lote_id}`}
                      </Text>
                      <Text style={[styles.loteEstado, { color: colorEstado }]}>{estado}</Text>
                    </View>
                    <Text style={styles.loteDetail}>Compra: {item.fecha_compra?.substring(0, 10)}</Text>
                    <Text style={styles.loteDetail}>Proveedor: {item.proveedor}</Text>
                    <View style={styles.loteRow}>
                      <Text style={styles.loteDetail}>Original: {item.cantidad_original}</Text>
                      <Text style={styles.loteDetail}>Vendido: {item.cantidad_original - item.cantidad_restante}</Text>
                      <Text style={styles.loteDetailBold}>Restante: {item.cantidad_restante}</Text>
                    </View>
                    <View style={styles.loteRow}>
                      <Text style={styles.loteDetail}>Costo: ${item.precio_costo.toFixed(2)}</Text>
                      <Text style={styles.loteDetail}>Venta: ${item.precio_venta_lote.toFixed(2)}</Text>
                      <Text style={[styles.loteDetail, styles.loteVendidoPct]}>{pctVendido}% vendido</Text>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </>
      )}

      {!productoSeleccionado && (
        <Text style={styles.emptyTextCenter}>
          Seleccioná un producto para ver sus lotes.
        </Text>
      )}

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
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  productList: {
    maxHeight: 160,
    marginBottom: Spacing.lg,
  },
  emptyText: {
    color: Colors.textMuted,
  },
  emptyTextCenter: {
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 32,
  },
  productItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.white,
  },
  productItemSelected: {
    backgroundColor: Colors.primaryLight,
  },
  productName: {
    fontWeight: 'normal',
  },
  productNameSelected: {
    fontWeight: 'bold',
  },
  productStock: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  productHeaderTitle: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  detailButton: {
    padding: 6,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
  },
  detailButtonText: {
    fontSize: 12,
  },
  loteCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.cardBg,
    borderLeftWidth: 4,
    borderLeftColor: Colors.borderSubtle,
  },
  loteCardActive: {
    backgroundColor: Colors.primaryLight,
    borderLeftColor: Colors.primaryContainer,
  },
  loteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  loteTitle: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  loteEstado: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  loteDetail: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  loteDetailBold: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  loteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  loteVendidoPct: {
    color: Colors.secondary,
  },
});
