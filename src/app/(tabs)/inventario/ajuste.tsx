import { useAjustesVM } from '@/viewmodels/useAjustesVM';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeScreen } from '@/components/SafeScreen';
import { BorderRadius, Colors, Spacing, Typography } from '@/theme';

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

  if (loading && ajustes.length === 0) return <ActivityIndicator style={styles.loading} size="large" />;

  return (
    <SafeScreen>
      <ScrollView style={styles.container}>

      {/* Selector de producto */}
      <Text style={styles.sectionTitle}>Producto</Text>
      <TextInput
        placeholder="Buscar producto..."
        value={busqueda}
        onChangeText={(t) => {
          setBusqueda(t);
          setProductoSeleccionado(null);
        }}
        style={styles.input}
      />
      {busqueda.length > 0 && !productoSeleccionado && (
        <View style={styles.searchResults}>
          {productosFiltrados.slice(0, 8).map((item) => (
            <TouchableOpacity
              key={`sel-${item.id}`}
              onPress={() => {
                setProductoSeleccionado(item.id);
                setBusqueda(item.nombre);
              }}
              style={styles.searchResultItem}
            >
              <Text>{item.nombre}</Text>
              <Text style={styles.searchResultStock}>Stock actual: {item.stock_actual}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Info del producto seleccionado */}
      {productoActual && (
        <View style={styles.productInfo}>
          <Text style={styles.productInfoName}>{productoActual.nombre}</Text>
          <Text style={styles.productInfoStock}>Stock actual: {productoActual.stock_actual}</Text>
        </View>
      )}

      {/* Tipo de ajuste */}
      <Text style={styles.sectionTitle}>Tipo de ajuste</Text>
      <View style={styles.tipoRow}>
        {(['entrada', 'salida'] as TipoAjuste[]).map((t, index) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTipo(t)}
            style={[
              styles.tipoButton,
              tipo === t && (t === 'entrada' ? styles.tipoButtonEntrada : styles.tipoButtonSalida),
              index === 0 && styles.tipoButtonFirst,
            ]}
          >
            <Text style={[
              styles.tipoButtonText,
              tipo === t && styles.tipoButtonTextActive,
            ]}>
              {t === 'entrada' ? '+ Entrada' : '− Salida'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Cantidad */}
      <Text style={styles.sectionTitle}>Cantidad</Text>
      <TextInput
        value={cantidad}
        onChangeText={setCantidad}
        keyboardType="decimal-pad"
        placeholder="Ej: 10"
        style={[styles.input, styles.inputSpacing]}
      />

      {/* Motivo */}
      <Text style={styles.sectionTitle}>Motivo</Text>
      <TextInput
        value={motivo}
        onChangeText={setMotivo}
        placeholder="Ej: conteo físico, merma, robo..."
        style={[styles.input, styles.inputSpacing, styles.inputMarginBottom]}
      />

      {/* Botón registrar */}
      <TouchableOpacity
        onPress={registrarAjuste}
        disabled={guardando}
        style={styles.submitButton}
      >
        {guardando
          ? <ActivityIndicator color={Colors.onPrimary} />
          : <Text style={styles.submitButtonText}>Registrar Ajuste</Text>
        }
      </TouchableOpacity>

      {/* Historial reciente */}
      <Text style={styles.sectionTitle}>Historial reciente</Text>
      {ajustes.length === 0 ? (
        <Text style={styles.emptyText}>Sin ajustes registrados.</Text>
      ) : (
        <View>
          {ajustes.slice(0, 20).map((item: any) => (
            <View key={`aj-${item.id}`} style={styles.historialItem}>
              <Text style={[
                styles.historialIcon,
                { color: item.tipo === 'entrada' ? Colors.secondary : Colors.danger },
              ]}>
                {item.tipo === 'entrada' ? '▲' : '▼'}
              </Text>
              <View style={styles.historialContent}>
                <Text style={styles.historialProducto}>{item.producto ?? item.producto_id}</Text>
                <Text style={styles.historialMotivo}>{item.motivo}</Text>
                <Text style={styles.historialFecha}>{item.fecha?.substring(0, 16)}</Text>
              </View>
              <Text style={[
                styles.historialCantidad,
                { color: item.tipo === 'entrada' ? Colors.secondary : Colors.danger },
              ]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
  },
  loading: {
    flex: 1,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  inputSpacing: {
    marginBottom: Spacing.md,
  },
  inputMarginBottom: {
    marginBottom: Spacing.lg,
  },
  searchResults: {
    maxHeight: 150,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  searchResultItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  searchResultStock: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  productInfo: {
    backgroundColor: Colors.primaryLight,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  productInfoName: {
    fontWeight: 'bold',
  },
  productInfoStock: {
    color: Colors.textSecondary,
  },
  tipoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  tipoButton: {
    flex: 1,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
  },
  tipoButtonFirst: {
    marginRight: Spacing.xs,
  },
  tipoButtonEntrada: {
    backgroundColor: Colors.secondary,
  },
  tipoButtonSalida: {
    backgroundColor: Colors.danger,
  },
  tipoButtonText: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
  },
  tipoButtonTextActive: {
    color: Colors.onPrimary,
  },
  submitButton: {
    backgroundColor: Colors.primaryContainer,
    padding: Spacing.lg + 2,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  submitButtonText: {
    ...Typography.button,
    color: Colors.onPrimary,
  },
  emptyText: {
    color: Colors.textMuted,
  },
  historialItem: {
    padding: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historialIcon: {
    fontSize: 18,
    marginRight: Spacing.xs,
  },
  historialContent: {
    flex: 1,
  },
  historialProducto: {
    fontWeight: 'bold',
  },
  historialMotivo: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  historialFecha: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  historialCantidad: {
    fontWeight: 'bold',
  },
});
