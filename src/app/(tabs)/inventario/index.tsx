import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useIsFocused } from '@react-navigation/native';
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

export default function ProductosScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { stockAlertas, loading, error, fetchStockAlertas } = useProductosVM();
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    if (!isFocused) return;
    fetchStockAlertas();
  }, [isFocused]);

  const productosFiltrados = stockAlertas.filter((p: any) =>
    p.producto.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error) return <Text style={{ padding: 16, color: 'red' }}>{error}</Text>;

  return (
    <View style={{ flex: 1, padding: 16 }}>

      {/* Buscador */}
      <TextInput
        placeholder="Buscar producto..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 8, borderRadius: 6 }}
      />

      {/* Accesos rápidos */}
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/inventario/reposicion' as any)}
          style={{ flex: 1, padding: 10, backgroundColor: '#fef3c7', borderRadius: 6, marginRight: 8 }}
        >
          <Text style={{ textAlign: 'center' }}>⚠️ Reponer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/inventario/ajuste' as any)}
          style={{ flex: 1, padding: 10, backgroundColor: '#ede9fe', borderRadius: 6 }}
        >
          <Text style={{ textAlign: 'center' }}>📋 Ajuste</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/inventario/lotes' as any)}
          style={{ flex: 1, padding: 10, backgroundColor: '#dbeafe', borderRadius: 6 }}
        >
          <Text style={{ textAlign: 'center' }}>📦 Lotes</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de productos con estado de stock */}
      <FlatList
        data={productosFiltrados}
        keyExtractor={(item: any) => `prod-${item.id}`}
        ListEmptyComponent={<Text style={{ color: '#999', textAlign: 'center' }}>No hay productos.</Text>}
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() => router.push(`/(tabs)/inventario/${item.id}` as any)}
            style={{
              padding: 12,
              borderBottomWidth: 1,
              borderColor: '#eee',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 'bold' }}>{item.producto}</Text>
              <Text style={{ color: '#666', fontSize: 12 }}>{item.categoria}</Text>
              <Text style={{ color: '#666', fontSize: 12 }}>
                Stock: {item.stock_actual} | Mín: {item.stock_minimo} | ${item.precio_venta?.toFixed(2)}
              </Text>
            </View>
            <View style={{
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: item.estado_stock === 'REPONER' ? '#fee2e2' : '#dcfce7',
            }}>
              <Text style={{
                fontSize: 11,
                fontWeight: 'bold',
                color: item.estado_stock === 'REPONER' ? '#dc2626' : '#16a34a',
              }}>
                {item.estado_stock}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

    </View>
  );
}