import { useComprasVM } from '@/viewmodels/useComprasVM';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useProveedoresVM } from '@/viewmodels/useProveedoresVM';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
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

interface CompraLinea {
  producto_id: number;
  nombre: string;
  cantidad: string;
  precio_costo: string;
}

export default function NuevaCompraScreen() {
  const router = useRouter();
  const { items: productos, fetchAll: fetchProductos, loading: loadingProductos } = useProductosVM();
  const { items: proveedores, fetchAll: fetchProveedores, loading: loadingProveedores } = useProveedoresVM();
  const { createConDetalles, loading: loadingCompra, error } = useComprasVM();

  const [proveedorId, setProveedorId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [nroFactura, setNroFactura] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [lineas, setLineas] = useState<CompraLinea[]>([]);

  useEffect(() => {
    fetchProductos();
    fetchProveedores();
  }, []);

  const productosFiltrados = productos.filter(
    (item) =>
      item.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
      item.activo === 1
  );

  const totalCompra = useMemo(
    () =>
      lineas.reduce((sum, item) => {
        const cantidad = parseInt(item.cantidad, 10) || 0;
        const precio = parseFloat(item.precio_costo) || 0;
        return sum + cantidad * precio;
      }, 0),
    [lineas]
  );

  function agregarAlPedido(productoId: number, nombre: string) {
    setLineas((prev) => {
      const existente = prev.find((item) => item.producto_id === productoId);
      if (existente) {
        return prev.map((item) =>
          item.producto_id === productoId
            ? { ...item, cantidad: String((parseInt(item.cantidad, 10) || 0) + 1) }
            : item
        );
      }

      return [...prev, { producto_id: productoId, nombre, cantidad: '1', precio_costo: '0' }];
    });
  }

  function cambiarCantidad(producto_id: number, value: string) {
    const sanitized = value.replace(/[^0-9]/g, '');
    setLineas((prev) =>
      prev.map((item) =>
        item.producto_id === producto_id
          ? { ...item, cantidad: sanitized }
          : item
      )
    );
  }

  function cambiarPrecio(producto_id: number, value: string) {
    let normalized = value.replace(',', '.').replace(/[^0-9.]/g, '');
    const parts = normalized.split('.');
    if (parts.length > 2) {
      normalized = `${parts[0]}.${parts.slice(1).join('')}`;
    }
    if (normalized === '.') {
      normalized = '0.';
    }
    setLineas((prev) =>
      prev.map((item) =>
        item.producto_id === producto_id
          ? { ...item, precio_costo: normalized }
          : item
      )
    );
  }

  async function confirmarCompra() {
    if (!proveedorId) {
      Alert.alert('Proveedor requerido', 'Seleccioná un proveedor antes de guardar.');
      return;
    }

    if (lineas.length === 0) {
      Alert.alert('Compra vacía', 'Agregá al menos un producto al pedido.');
      return;
    }

    const invalid = lineas.find((item) => {
      const cantidad = parseInt(item.cantidad, 10) || 0;
      const precio = parseFloat(item.precio_costo) || 0;
      return cantidad <= 0 || precio <= 0;
    });
    if (invalid) {
      Alert.alert(
        'Datos incompletos',
        'Cada línea debe tener cantidad y precio de costo válidos.'
      );
      return;
    }

    const detalles = lineas.map((item) => ({
      compra_id: 0,
      producto_id: item.producto_id,
      cantidad: parseInt(item.cantidad, 10) || 0,
      precio_costo: parseFloat(item.precio_costo) || 0,
    }));

    try {
      const compraId = await createConDetalles(
        {
          proveedor_id: proveedorId,
          nro_factura: nroFactura || null,
          observaciones: observaciones || null,
        },
        detalles
      );

      Alert.alert(
        'Compra registrada',
        `Compra #${compraId} registrada por $${totalCompra.toFixed(2)}`,
        [{ text: 'OK', onPress: () => router.push('/(tabs)/compras' as any) }]
      );

      setProveedorId(null);
      setNroFactura('');
      setObservaciones('');
      setLineas([]);
      setBusqueda('');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'No se pudo registrar la compra.');
    }
  }

  if (loadingProductos || loadingProveedores || loadingCompra) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  return (
    <FlatList
      data={busqueda.trim() ? productosFiltrados : []}
      keyExtractor={(item) => `prod-${item.id}`}
      contentContainerStyle={{ padding: 16, paddingBottom: 32, backgroundColor: '#fff' }}
      ListHeaderComponent={
        <>
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Proveedor</Text>
          <View style={{ minHeight: 56, marginBottom: 16 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ alignItems: 'center', paddingVertical: 4 }}
              style={{ minHeight: 56 }}
            >
              {proveedores.length === 0 ? (
                <View
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    backgroundColor: '#f8fafc',
                    borderWidth: 1,
                    borderColor: '#cfe8ff',
                  }}
                >
                  <Text style={{ color: '#0f172a' }}>
                    No hay proveedores. Cargá uno desde Más → Proveedores.
                  </Text>
                </View>
              ) : (
                proveedores.map((proveedor, index) => (
                  <TouchableOpacity
                    key={proveedor.id}
                    onPress={() => setProveedorId(proveedor.id)}
                    style={{
                      backgroundColor: proveedorId === proveedor.id ? '#2563eb' : '#f1f5f9',
                      paddingVertical: 10,
                      paddingHorizontal: 14,
                      borderRadius: 10,
                      marginRight: index < proveedores.length - 1 ? 8 : 0,
                    }}
                  >
                    <Text style={{ color: proveedorId === proveedor.id ? '#fff' : '#111' }}>
                      {proveedor.nombre}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>

          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Buscar producto</Text>
          <TextInput
            placeholder="Buscar producto..."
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
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
            {busqueda.trim() ? 'Productos encontrados' : 'Ingresá texto para buscar productos'}
          </Text>
        </>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => agregarAlPedido(item.id, item.nombre)}
          style={{
            padding: 12,
            borderBottomWidth: 1,
            borderColor: '#e2e8f0',
            backgroundColor: '#fff',
          }}
        >
          <Text style={{ fontWeight: 'bold' }}>{item.nombre}</Text>
          <Text style={{ color: '#555', fontSize: 12 }}>
            Stock actual: {item.stock_actual}
          </Text>
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <Text style={{ color: '#999' }}>
          {busqueda.trim() ? 'No hay productos disponibles.' : 'Aún no hay búsqueda activa.'}
        </Text>
      }
      ListFooterComponent={
        <>
          <Text style={{ fontWeight: 'bold', marginVertical: 12 }}>Detalles de la compra</Text>
          {lineas.length === 0 ? (
            <Text style={{ color: '#999', marginBottom: 16 }}>No hay productos en la compra.</Text>
          ) : (
            <View style={{ marginBottom: 16 }}>
              {lineas.map((item) => (
                <View
                  key={item.producto_id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    backgroundColor: '#f8fafc',
                    marginBottom: 10,
                  }}
                >
                  <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>{item.nombre}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <TouchableOpacity
                      onPress={() => cambiarCantidad(item.producto_id, String((parseInt(item.cantidad, 10) || 0) - 1))}
                      style={{ padding: 6, marginRight: 8 }}
                    >
                      <Text style={{ fontSize: 20 }}>−</Text>
                    </TouchableOpacity>
                    <TextInput
                      keyboardType="numeric"
                      placeholder="Cant"
                      value={item.cantidad}
                      onChangeText={(value) => cambiarCantidad(item.producto_id, value)}
                      style={{
                        minWidth: 56,
                        textAlign: 'center',
                        marginRight: 8,
                        borderWidth: 1,
                        borderColor: '#ccc',
                        borderRadius: 8,
                        padding: 6,
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => cambiarCantidad(item.producto_id, String((parseInt(item.cantidad, 10) || 0) + 1))}
                      style={{ padding: 6, marginRight: 8 }}
                    >
                      <Text style={{ fontSize: 20 }}>+</Text>
                    </TouchableOpacity>
                    <TextInput
                      keyboardType="decimal-pad"
                      placeholder="Costo unitario"
                      value={item.precio_costo}
                      onChangeText={(value) => cambiarPrecio(item.producto_id, value)}
                      style={{
                        flex: 1,
                        borderWidth: 1,
                        borderColor: '#ccc',
                        borderRadius: 8,
                        padding: 8,
                      }}
                    />
                  </View>
                  <Text style={{ color: '#374151' }}>
                    Subtotal: ${(
                      (parseInt(item.cantidad, 10) || 0) *
                      (parseFloat(item.precio_costo) || 0)
                    ).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <TextInput
            placeholder="Nro. factura (opcional)"
            value={nroFactura}
            onChangeText={setNroFactura}
            style={{
              borderWidth: 1,
              borderColor: '#ccc',
              padding: 10,
              borderRadius: 8,
              marginBottom: 12,
            }}
          />
          <TextInput
            placeholder="Observaciones (opcional)"
            value={observaciones}
            onChangeText={setObservaciones}
            multiline
            style={{
              borderWidth: 1,
              borderColor: '#ccc',
              padding: 10,
              borderRadius: 8,
              minHeight: 80,
              marginBottom: 16,
            }}
          />

          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
              Total: ${totalCompra.toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity
            onPress={confirmarCompra}
            disabled={loadingCompra || lineas.length === 0}
            style={{
              backgroundColor: lineas.length === 0 ? '#9ca3af' : '#16a34a',
              padding: 14,
              borderRadius: 10,
              alignItems: 'center',
            }}
          >
            {loadingCompra ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Registrar compra</Text>
            )}
          </TouchableOpacity>

          {error ? <Text style={{ color: 'red', marginTop: 12 }}>{error}</Text> : null}
        </>
      }
    />
  );
}
