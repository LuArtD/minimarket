import { useComprasVM } from '@/viewmodels/useComprasVM';
import { useProveedoresVM } from '@/viewmodels/useProveedoresVM';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeScreen } from '@/components/SafeScreen';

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

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error) return <Text style={{ padding: 16, color: 'red' }}>{error}</Text>;

  return (
    <SafeScreen style={{ flex: 1, padding: 16 }}>
      <TouchableOpacity
        onPress={() => router.push('/(tabs)/compras/nueva' as any)}
        style={{
          backgroundColor: '#2563eb',
          padding: 14,
          borderRadius: 10,
          marginBottom: 16,
        }}
      >
        <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>
          + Nueva compra
        </Text>
      </TouchableOpacity>

      <FlatList
        data={compras}
        keyExtractor={(item) => `compra-${item.id}`}
        ListEmptyComponent={
          <Text style={{ color: '#999', textAlign: 'center', marginTop: 24 }}>
            No hay compras registradas.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={{
              padding: 14,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#e5e7eb',
              marginBottom: 12,
              backgroundColor: '#f8fafc',
            }}
          >
            <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Compra #{item.id}</Text>
            <Text style={{ color: '#4b5563', marginBottom: 4 }}>
              Fecha: {item.fecha?.substring(0, 10)}
            </Text>
            <Text style={{ color: '#4b5563', marginBottom: 4 }}>
              Proveedor: {getProveedorNombre(item.proveedor_id)}
            </Text>
            <Text style={{ color: '#111', fontWeight: 'bold' }}>
              Total: ${item.total?.toFixed(2) ?? '0.00'}
            </Text>
          </View>
        )}
      />
    </SafeScreen>
  );
}
