import { MetodoPago } from '@/models/Producto';
import { VentaItemRequest } from '@/services/FifoService';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useVentasVM } from '@/viewmodels/useVentasVM';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ItemCarrito {
  producto_id: number;
  nombre: string;
  precio_venta: number;
  cantidad: number;
}

export default function NuevaVentaScreen() {
  const router = useRouter();
  const { items: productos, loading: loadingProductos, fetchAll } = useProductosVM();
  const { createWithItems, loading: loadingVenta, error } = useVentasVM();

  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('efectivo');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  const productosFiltrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
      p.activo === 1
  );

  const totalCarrito = carrito.reduce(
    (sum, item) => sum + item.precio_venta * item.cantidad,
    0
  );

  function agregarAlCarrito(producto_id: number, nombre: string, precio_venta: number, stock_actual: number) {
    if (stock_actual <= 0) {
      Alert.alert('Sin stock', `${nombre} no tiene stock disponible.`);
      return;
    }
    setCarrito((prev) => {
      const existe = prev.find((i) => i.producto_id === producto_id);
      if (existe) {
        return prev.map((i) =>
          i.producto_id === producto_id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { producto_id, nombre, precio_venta, cantidad: 1 }];
    });
  }

  function cambiarCantidad(producto_id: number, cantidad: number) {
    if (cantidad <= 0) {
      setCarrito((prev) => prev.filter((i) => i.producto_id !== producto_id));
    } else {
      setCarrito((prev) =>
        prev.map((i) =>
          i.producto_id === producto_id ? { ...i, cantidad } : i
        )
      );
    }
  }

  async function confirmarVenta() {
    if (carrito.length === 0) {
      Alert.alert('Carrito vacío', 'Agregá al menos un producto.');
      return;
    }

    const items: VentaItemRequest[] = carrito.map((i) => ({
      producto_id: i.producto_id,
      cantidad: i.cantidad,
    }));

    const id = await createWithItems({ metodo_pago: metodoPago }, items);

    if (id) {
      await fetchAll(false);
      setCarrito([]);
      setBusqueda('');
      Alert.alert(
        '✅ Venta registrada',
        `Venta #${id} por $${totalCarrito.toFixed(2)}`
      );
    } else {
      Alert.alert('Error', error ?? 'No se pudo registrar la venta.');
    }
  }

  if (loadingProductos) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>

      {/* Buscador */}
      <TextInput
        placeholder="Buscar producto..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 8, borderRadius: 6 }}
      />

      {/* Lista de productos */}
      <FlatList
        data={productosFiltrados}
        keyExtractor={(item) => `prod-${item.id}`}
        style={{ maxHeight: 220, marginBottom: 8 }}
        ListEmptyComponent={<Text style={{ color: '#999' }}>No hay productos.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => agregarAlCarrito(item.id, item.nombre, item.precio_venta, item.stock_actual)}
            style={{ padding: 10, borderBottomWidth: 1, borderColor: '#eee' }}
          >
            <Text style={{ fontWeight: 'bold' }}>{item.nombre}</Text>
            <Text style={{ color: item.stock_actual <= 0 ? 'red' : '#555' }}>
              Stock: {item.stock_actual} | ${item.precio_venta.toFixed(2)}
              {item.stock_actual <= 0 ? '  ⚠️ Sin stock' : ''}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Carrito */}
      <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>
        Carrito ({carrito.length})
      </Text>
      <FlatList
        data={carrito}
        keyExtractor={(item) => `carrito-${item.producto_id}`}
        style={{ maxHeight: 200, marginBottom: 8 }}
        ListEmptyComponent={<Text style={{ color: '#999' }}>Carrito vacío.</Text>}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderColor: '#eee' }}>
            <View style={{ flex: 1 }}>
              <Text>{item.nombre}</Text>
              <Text style={{ color: '#555' }}>${(item.precio_venta * item.cantidad).toFixed(2)}</Text>
            </View>
            <TouchableOpacity onPress={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}
              style={{ padding: 6 }}>
              <Text style={{ fontSize: 18 }}>−</Text>
            </TouchableOpacity>
            <Text style={{ marginHorizontal: 8 }}>{item.cantidad}</Text>
            <TouchableOpacity onPress={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}
              style={{ padding: 6 }}>
              <Text style={{ fontSize: 18 }}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Método de pago */}
      <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Método de pago</Text>
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>
        {(['efectivo', 'tarjeta', 'transferencia'] as MetodoPago[]).map((m, index) => (
          <TouchableOpacity
            key={m}
            onPress={() => setMetodoPago(m)}
            style={{
              padding: 8,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: metodoPago === m ? '#000' : '#ccc',
              backgroundColor: metodoPago === m ? '#000' : '#fff',
              marginRight: index < 2 ? 8 : 0,
            }}
          >
            <Text style={{ color: metodoPago === m ? '#fff' : '#000', textTransform: 'capitalize' }}>
              {m}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Total */}
      <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>
        Total: ${totalCarrito.toFixed(2)}
      </Text>

      {/* Confirmar */}
      <TouchableOpacity
        onPress={confirmarVenta}
        disabled={loadingVenta || carrito.length === 0}
        style={{
          backgroundColor: carrito.length === 0 ? '#ccc' : '#22c55e',
          padding: 14,
          borderRadius: 8,
          alignItems: 'center',
        }}
      >
        {loadingVenta
          ? <ActivityIndicator color="#fff" />
          : <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Confirmar Venta</Text>
        }
      </TouchableOpacity>

    </View>
  );
}