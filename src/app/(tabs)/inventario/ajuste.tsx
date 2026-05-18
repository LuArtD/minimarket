import { useAjustesVM } from '@/viewmodels/useAjustesVM';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeScreen } from '@/components/SafeScreen';

type TipoAjuste = 'entrada' | 'salida';

export default function AjusteInventarioScreen() {
  const { items: productos, fetchAll } = useProductosVM();
  const { items: ajustes, loading, error, create, fetchAll: fetchAjustes } = useAjustesVM();

  const [productoSeleccionado, setProductoSeleccionado] = useState<number | null>(null);
  const [tipo, setTipo] = useState<TipoAjuste>('entrada');
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    fetchAll();
    fetchAjustes();
  }, []);

  const productoActual = productos.find((p) => p.id === productoSeleccionado);

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) && p.activo === 1
  );

  async function registrarAjuste() {
    if (!productoSeleccionado) {
      Alert.alert('Error', 'Seleccioná un producto.');
      return;
    }
    const cant = parseFloat(cantidad);
    if (isNaN(cant) || cant <= 0) {
      Alert.alert('Error', 'Ingresá una cantidad válida mayor a 0.');
      return;
    }
    if (!motivo.trim()) {
      Alert.alert('Error', 'Ingresá un motivo para el ajuste.');
      return;
    }
    if (tipo === 'salida' && productoActual && cant > productoActual.stock_actual) {
      Alert.alert('Error', `Stock insuficiente. Disponible: ${productoActual.stock_actual}`);
      return;
    }

    setGuardando(true);
    await create({
      producto_id: productoSeleccionado,
      tipo,
      cantidad: cant,
      motivo: motivo.trim(),
      stock_antes: productoActual?.stock_actual ?? 0,
      stock_despues: tipo === 'entrada'
        ? (productoActual?.stock_actual ?? 0) + cant
        : (productoActual?.stock_actual ?? 0) - cant,
    });
    setGuardando(false);

    if (!error) {
      Alert.alert('✅ Ajuste registrado', `${tipo === 'entrada' ? '+' : '-'}${cant} unidades de ${productoActual?.nombre}`);
      setCantidad('');
      setMotivo('');
      setProductoSeleccionado(null);
      setBusqueda('');
      fetchAll();
      fetchAjustes();
    }
  }

  if (loading && ajustes.length === 0) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <SafeScreen>
      <ScrollView style={{ flex: 1, padding: 16 }}>

      {/* Selector de producto */}
      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Producto</Text>
      <TextInput
        placeholder="Buscar producto..."
        value={busqueda}
        onChangeText={(t) => {
          setBusqueda(t);
          setProductoSeleccionado(null);
        }}
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 6 }}
      />
      {busqueda.length > 0 && !productoSeleccionado && (
        <View style={{ maxHeight: 150, borderWidth: 1, borderColor: '#eee', borderRadius: 6, marginBottom: 8 }}>
          {productosFiltrados.slice(0, 8).map((item) => (
            <TouchableOpacity
              key={`sel-${item.id}`}
              onPress={() => {
                setProductoSeleccionado(item.id);
                setBusqueda(item.nombre);
              }}
              style={{ padding: 10, borderBottomWidth: 1, borderColor: '#f0f0f0' }}
            >
              <Text>{item.nombre}</Text>
              <Text style={{ color: '#666', fontSize: 12 }}>Stock actual: {item.stock_actual}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Info del producto seleccionado */}
      {productoActual && (
        <View style={{ backgroundColor: '#f0f9ff', padding: 10, borderRadius: 6, marginBottom: 12 }}>
          <Text style={{ fontWeight: 'bold' }}>{productoActual.nombre}</Text>
          <Text style={{ color: '#555' }}>Stock actual: {productoActual.stock_actual}</Text>
        </View>
      )}

      {/* Tipo de ajuste */}
      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Tipo de ajuste</Text>
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>
        {(['entrada', 'salida'] as TipoAjuste[]).map((t, index) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTipo(t)}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 6,
              alignItems: 'center',
              backgroundColor: tipo === t
                ? t === 'entrada' ? '#16a34a' : '#dc2626'
                : '#f3f4f6',
              marginRight: index === 0 ? 8 : 0,
            }}
          >
            <Text style={{ color: tipo === t ? '#fff' : '#333', fontWeight: 'bold' }}>
              {t === 'entrada' ? '+ Entrada' : '− Salida'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Cantidad */}
      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Cantidad</Text>
      <TextInput
        value={cantidad}
        onChangeText={setCantidad}
        keyboardType="decimal-pad"
        placeholder="Ej: 10"
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 12 }}
      />

      {/* Motivo */}
      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Motivo</Text>
      <TextInput
        value={motivo}
        onChangeText={setMotivo}
        placeholder="Ej: conteo físico, merma, robo..."
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, marginBottom: 16 }}
      />

      {/* Botón registrar */}
      <TouchableOpacity
        onPress={registrarAjuste}
        disabled={guardando}
        style={{
          backgroundColor: '#4f46e5',
          padding: 14,
          borderRadius: 8,
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        {guardando
          ? <ActivityIndicator color="#fff" />
          : <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Registrar Ajuste</Text>
        }
      </TouchableOpacity>

      {/* Historial reciente */}
      <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Historial reciente</Text>
      {ajustes.length === 0 ? (
        <Text style={{ color: '#999' }}>Sin ajustes registrados.</Text>
      ) : (
        <View>
          {ajustes.slice(0, 20).map((item: any) => (
            <View key={`aj-${item.id}`} style={{
              padding: 10,
              borderBottomWidth: 1,
              borderColor: '#eee',
              flexDirection: 'row',
              alignItems: 'center',
            }}>
              <Text style={{
                fontSize: 18,
                marginRight: 8,
                color: item.tipo === 'entrada' ? '#16a34a' : '#dc2626',
              }}>
                {item.tipo === 'entrada' ? '▲' : '▼'}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 'bold' }}>{item.producto ?? item.producto_id}</Text>
                <Text style={{ fontSize: 12, color: '#555' }}>{item.motivo}</Text>
                <Text style={{ fontSize: 12, color: '#888' }}>{item.fecha?.substring(0, 16)}</Text>
              </View>
              <Text style={{
                fontWeight: 'bold',
                color: item.tipo === 'entrada' ? '#16a34a' : '#dc2626',
              }}>
                {item.tipo === 'entrada' ? '+' : '-'}{item.cantidad}
              </Text>
            </View>
          ))}
        </View>
      )}

    </ScrollView>
    </SafeScreen>
  );
}