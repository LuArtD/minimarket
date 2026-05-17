import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function ProductoDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const {
    items,
    lotes,
    loading,
    error,
    fetchAll,
    fetchLotesDisponibles,
    updateMargen,
    update,
  } = useProductosVM();

  const idNumero = id ? Number(id) : NaN;
  const producto = Number.isInteger(idNumero) ? items.find((p) => p.id === idNumero) : undefined;

  const [editandoMargen, setEditandoMargen] = useState(false);
  const [nuevoMargen, setNuevoMargen] = useState('');
  const [motivoMargen, setMotivoMargen] = useState('');
  const [editandoStockMin, setEditandoStockMin] = useState(false);
  const [nuevoStockMin, setNuevoStockMin] = useState('');

  useEffect(() => {
    console.log('[Detail] ID recibido:', id, '| tipo:', typeof id, '| parsed:', idNumero);
    console.log('[Detail] Items en store al montar:', items.length);
    fetchAll().then(() => {
      const store = useProductosVM.getState();
      console.log('[Detail] Items después de fetchAll:', store.items.length);
      const found = Number.isInteger(idNumero) ? store.items.find((p) => p.id === idNumero) : undefined;
      console.log('[Detail] Producto encontrado:', found?.nombre ?? 'NO ENCONTRADO');
      console.log('[Detail] IDs disponibles:', store.items.map((p) => p.id));
    });
    if (Number.isInteger(idNumero)) fetchLotesDisponibles(idNumero);
  }, [id]);

  useEffect(() => {
    if (producto) {
      setNuevoMargen(`${producto.margen_ganancia_pct}`);
      setNuevoStockMin(`${producto.stock_minimo}`);
    }
  }, [producto]);

  async function guardarMargen() {
    const pct = parseFloat(nuevoMargen);
    if (isNaN(pct) || pct < 0) {
      Alert.alert('Error', 'Ingresá un porcentaje válido.');
      return;
    }
    if (!Number.isInteger(idNumero)) {
      Alert.alert('Error', 'ID de producto inválido.');
      return;
    }
    await updateMargen({ id: idNumero, margen_ganancia_pct: pct, motivo: motivoMargen });
    await fetchAll();
    await fetchLotesDisponibles(idNumero);
    setEditandoMargen(false);
    setMotivoMargen('');
  }

  async function guardarStockMin() {
    const min = parseFloat(nuevoStockMin);
    if (isNaN(min) || min < 0) {
      Alert.alert('Error', 'Ingresá un valor válido.');
      return;
    }
    if (!Number.isInteger(idNumero)) {
      Alert.alert('Error', 'ID de producto inválido.');
      return;
    }
    await update(idNumero, { stock_minimo: min });
    await fetchAll();
    setEditandoStockMin(false);
  }

  if (id && !Number.isInteger(idNumero)) {
    return <Text style={{ padding: 16 }}>ID inválido: {id}</Text>;
  }

  if (loading || (!producto && items.length === 0)) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }
  if (error) return <Text style={{ padding: 16, color: 'red' }}>{error}</Text>;
  if (!producto) return <Text style={{ padding: 16 }}>Producto no encontrado. ID: {id}</Text>;

  return (
    <ScrollView style={{ flex: 1, padding: 16 }}>

      {/* Cabecera */}
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 4 }}>{producto.nombre}</Text>
      <Text style={{ color: '#666', marginBottom: 16 }}>{producto.descripcion ?? 'Sin descripción'}</Text>

      {/* Info general */}
      <View style={{ backgroundColor: '#f9f9f9', padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <Text>💰 Precio de venta: <Text style={{ fontWeight: 'bold' }}>${producto.precio_venta.toFixed(2)}</Text></Text>
        <Text>📦 Stock actual: <Text style={{ fontWeight: 'bold' }}>{producto.stock_actual}</Text></Text>
        <Text style={{ color: producto.stock_actual <= producto.stock_minimo ? 'red' : '#333' }}>
          ⚠️ Stock mínimo: <Text style={{ fontWeight: 'bold' }}>{producto.stock_minimo}</Text>
        </Text>
      </View>

      {/* Margen de ganancia */}
      <View style={{ backgroundColor: '#f0fdf4', padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>📈 Margen de ganancia</Text>
        {editandoMargen ? (
          <View>
            <TextInput
              value={nuevoMargen}
              onChangeText={setNuevoMargen}
              keyboardType="decimal-pad"
              placeholder="Nuevo margen %"
              style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 6 }}
            />
            <TextInput
              value={motivoMargen}
              onChangeText={setMotivoMargen}
              placeholder="Motivo del cambio (opcional)"
              style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 6 }}
            />
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity onPress={guardarMargen}
                style={{ flex: 1, backgroundColor: '#16a34a', padding: 10, borderRadius: 6, alignItems: 'center', marginRight: 8 }}>
                <Text style={{ color: '#fff' }}>Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEditandoMargen(false)}
                style={{ flex: 1, backgroundColor: '#ccc', padding: 10, borderRadius: 6, alignItems: 'center' }}>
                <Text>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text>Margen actual: <Text style={{ fontWeight: 'bold' }}>{producto.margen_ganancia_pct}%</Text></Text>
            <TouchableOpacity onPress={() => setEditandoMargen(true)}
              style={{ backgroundColor: '#16a34a', padding: 8, borderRadius: 6 }}>
              <Text style={{ color: '#fff' }}>Editar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Stock mínimo */}
      <View style={{ backgroundColor: '#fefce8', padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>🔔 Stock mínimo</Text>
        {editandoStockMin ? (
          <View>
            <TextInput
              value={nuevoStockMin}
              onChangeText={setNuevoStockMin}
              keyboardType="decimal-pad"
              placeholder="Nuevo stock mínimo"
              style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 6 }}
            />
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity onPress={guardarStockMin}
                style={{ flex: 1, backgroundColor: '#ca8a04', padding: 10, borderRadius: 6, alignItems: 'center', marginRight: 8 }}>
                <Text style={{ color: '#fff' }}>Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEditandoStockMin(false)}
                style={{ flex: 1, backgroundColor: '#ccc', padding: 10, borderRadius: 6, alignItems: 'center' }}>
                <Text>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text>Mínimo: <Text style={{ fontWeight: 'bold' }}>{producto.stock_minimo}</Text></Text>
            <TouchableOpacity onPress={() => setEditandoStockMin(true)}
              style={{ backgroundColor: '#ca8a04', padding: 8, borderRadius: 6 }}>
              <Text style={{ color: '#fff' }}>Editar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Lotes activos FIFO */}
      <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>📦 Lotes activos (FIFO)</Text>
      {lotes.length === 0 ? (
        <Text style={{ color: '#999', marginBottom: 16 }}>Sin lotes disponibles.</Text>
      ) : (
        <FlatList
          data={lotes}
          keyExtractor={(item) => `lote-${item.lote_id}`}
          scrollEnabled={false}
          renderItem={({ item, index }) => (
            <View style={{
              padding: 10,
              marginBottom: 6,
              borderRadius: 6,
              backgroundColor: index === 0 ? '#dbeafe' : '#f9f9f9',
              borderLeftWidth: 3,
              borderLeftColor: index === 0 ? '#2563eb' : '#ccc',
            }}>
              <Text style={{ fontSize: 12, color: '#555' }}>
                {index === 0 ? '🔵 Siguiente en vender' : `Lote #${item.lote_id}`}
              </Text>
              <Text>Fecha compra: {item.fecha_compra?.substring(0, 10)}</Text>
              <Text>Disponible: {item.cantidad_restante} | Costo: ${item.precio_costo.toFixed(2)} | Venta: ${item.precio_venta_lote.toFixed(2)}</Text>
              <Text style={{ color: '#555', fontSize: 12 }}>Proveedor: {item.proveedor}</Text>
            </View>
          )}
        />
      )}

      {/* Navegación */}
      <TouchableOpacity
        onPress={() => router.push('/(tabs)/mas/historial-margenes' as any)}
        style={{ padding: 12, backgroundColor: '#f3f4f6', borderRadius: 6, marginBottom: 32, alignItems: 'center' }}
      >
        <Text>Ver historial de cambios de margen →</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}