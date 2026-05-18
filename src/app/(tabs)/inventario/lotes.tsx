import { useComprasVM } from '@/viewmodels/useComprasVM';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeScreen } from '@/components/SafeScreen';

export default function LotesScreen() {
  const router = useRouter();
  const { items: productos, fetchAll } = useProductosVM();
  const { loading, error } = useComprasVM();
  const { lotes, fetchLotesDisponibles } = useProductosVM();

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

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error) return <Text style={{ padding: 16, color: 'red' }}>{error}</Text>;

  return (
    <SafeScreen style={{ flex: 1, padding: 16 }}>

      {/* Selector de producto */}
      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Seleccioná un producto</Text>
      <TextInput
        placeholder="Buscar producto..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 8 }}
      />
      <FlatList
        data={productosFiltrados}
        keyExtractor={(item) => `sel-${item.id}`}
        style={{ maxHeight: 160, marginBottom: 16 }}
        ListEmptyComponent={<Text style={{ color: '#999' }}>Sin productos.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              setProductoSeleccionado(item.id);
              setBusqueda(item.nombre);
            }}
            style={{
              padding: 10,
              borderBottomWidth: 1,
              borderColor: '#eee',
              backgroundColor: productoSeleccionado === item.id ? '#dbeafe' : '#fff',
            }}
          >
            <Text style={{ fontWeight: productoSeleccionado === item.id ? 'bold' : 'normal' }}>
              {item.nombre}
            </Text>
            <Text style={{ color: '#666', fontSize: 12 }}>Stock: {item.stock_actual}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Lotes del producto seleccionado */}
      {productoActual && (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{productoActual.nombre}</Text>
            <TouchableOpacity
              onPress={() => router.push(`/(tabs)/inventario/${productoActual.id}` as any)}
              style={{ padding: 6, backgroundColor: '#f3f4f6', borderRadius: 6 }}
            >
              <Text style={{ fontSize: 12 }}>Ver detalle →</Text>
            </TouchableOpacity>
          </View>

          {lotes.length === 0 ? (
            <Text style={{ color: '#999' }}>Sin lotes disponibles para este producto.</Text>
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
                  estado === 'AGOTADO' ? '#dc2626' :
                  estado === 'EN CURSO' ? '#16a34a' : '#ca8a04';

                return (
                  <View style={{
                    padding: 12,
                    marginBottom: 8,
                    borderRadius: 8,
                    backgroundColor: index === 0 ? '#eff6ff' : '#fafafa',
                    borderLeftWidth: 4,
                    borderLeftColor: index === 0 ? '#2563eb' : '#e5e7eb',
                  }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 13 }}>
                        {index === 0 ? '🔵 Lote FIFO activo' : `Lote #${item.lote_id}`}
                      </Text>
                      <Text style={{ color: colorEstado, fontWeight: 'bold', fontSize: 12 }}>{estado}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: '#555' }}>Compra: {item.fecha_compra?.substring(0, 10)}</Text>
                    <Text style={{ fontSize: 12, color: '#555' }}>Proveedor: {item.proveedor}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                      <Text style={{ fontSize: 12 }}>Original: {item.cantidad_original}</Text>
                      <Text style={{ fontSize: 12 }}>Vendido: {item.cantidad_original - item.cantidad_restante}</Text>
                      <Text style={{ fontSize: 12, fontWeight: 'bold' }}>Restante: {item.cantidad_restante}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                      <Text style={{ fontSize: 12 }}>Costo: ${item.precio_costo.toFixed(2)}</Text>
                      <Text style={{ fontSize: 12 }}>Venta: ${item.precio_venta_lote.toFixed(2)}</Text>
                      <Text style={{ fontSize: 12, color: '#16a34a' }}>{pctVendido}% vendido</Text>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </>
      )}

      {!productoSeleccionado && (
        <Text style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>
          Seleccioná un producto para ver sus lotes.
        </Text>
      )}

    </SafeScreen>
  );
}