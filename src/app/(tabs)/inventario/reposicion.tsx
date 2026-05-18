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

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error) return <Text style={{ padding: 16, color: 'red' }}>{error}</Text>;

  return (
    <SafeScreen style={{ flex: 1, padding: 16 }}>
      <TextInput
        placeholder="Buscar producto o categoría..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 10,
          borderRadius: 8,
          marginBottom: 12,
        }}
      />

      <FlatList
        data={productosFiltrados}
        keyExtractor={(item: any) => `reposicion-${item.id}`}
        ListEmptyComponent={
          <Text style={{ color: '#999', textAlign: 'center', marginTop: 24 }}>
            No hay productos que necesiten reposición.
          </Text>
        }
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() => router.push(`/(tabs)/inventario/${item.id}` as any)}
            style={{
              padding: 14,
              borderRadius: 10,
              backgroundColor: '#f8fafc',
              marginBottom: 10,
              borderWidth: 1,
              borderColor: '#e2e8f0',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{item.producto}</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: '#6b7280', fontSize: 12 }}>{item.categoria}</Text>
                <Text style={{ color: '#dc2626', fontWeight: 'bold' }}>Faltante: {item.faltante}</Text>
              </View>
            </View>
            <Text style={{ color: '#4b5563', fontSize: 13 }}>
              Stock actual: {item.stock_actual} · Mínimo: {item.stock_minimo}
            </Text>
          </TouchableOpacity>
        )}
      />
    </SafeScreen>
  );
}
