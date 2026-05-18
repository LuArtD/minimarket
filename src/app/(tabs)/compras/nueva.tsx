import { useComprasVM } from '@/viewmodels/useComprasVM';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useProveedoresVM } from '@/viewmodels/useProveedoresVM';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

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

  useEffect(() => { fetchProductos(); fetchProveedores(); }, []);

  const productosFiltrados = productos.filter((item) => item.nombre.toLowerCase().includes(busqueda.toLowerCase()) && item.activo === 1);

  const totalCompra = useMemo(() => lineas.reduce((sum, item) => { const c = parseInt(item.cantidad, 10) || 0; const p = parseFloat(item.precio_costo) || 0; return sum + c * p; }, 0), [lineas]);

  function agregarAlPedido(productoId: number, nombre: string) {
    setLineas((prev) => {
      const existente = prev.find((item) => item.producto_id === productoId);
      if (existente) return prev.map((item) => item.producto_id === productoId ? { ...item, cantidad: String((parseInt(item.cantidad, 10) || 0) + 1) } : item);
      return [...prev, { producto_id: productoId, nombre, cantidad: '1', precio_costo: '0' }];
    });
  }

  function cambiarCantidad(producto_id: number, value: string) { setLineas((prev) => prev.map((item) => item.producto_id === producto_id ? { ...item, cantidad: value.replace(/[^0-9]/g, '') } : item)); }
  function cambiarPrecio(producto_id: number, value: string) { let n = value.replace(',', '.').replace(/[^0-9.]/g, ''); const parts = n.split('.'); if (parts.length > 2) n = `${parts[0]}.${parts.slice(1).join('')}`; if (n === '.') n = '0.'; setLineas((prev) => prev.map((item) => item.producto_id === producto_id ? { ...item, precio_costo: n } : item)); }

  async function confirmarCompra() {
    if (!proveedorId) { Alert.alert('Proveedor requerido', 'Seleccioná un proveedor antes de guardar.'); return; }
    if (lineas.length === 0) { Alert.alert('Compra vacía', 'Agregá al menos un producto al pedido.'); return; }
    const invalid = lineas.find((item) => { const c = parseInt(item.cantidad, 10) || 0; const p = parseFloat(item.precio_costo) || 0; return c <= 0 || p <= 0; });
    if (invalid) { Alert.alert('Datos incompletos', 'Cada línea debe tener cantidad y precio de costo válidos.'); return; }
    const detalles = lineas.map((item) => ({ compra_id: 0, producto_id: item.producto_id, cantidad: parseInt(item.cantidad, 10) || 0, precio_costo: parseFloat(item.precio_costo) || 0 }));
    try {
      const compraId = await createConDetalles({ proveedor_id: proveedorId, nro_factura: nroFactura || null, observaciones: observaciones || null }, detalles);
      await fetchProductos();
      Alert.alert('Compra registrada', `Compra #${compraId} registrada por $${totalCompra.toFixed(2)}`, [{ text: 'OK', onPress: () => router.push('/(tabs)/compras' as any) }]);
      setProveedorId(null); setNroFactura(''); setObservaciones(''); setLineas([]); setBusqueda('');
    } catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo registrar la compra.'); }
  }

  if (loadingProductos || loadingProveedores || loadingCompra) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;

  return (
    <SafeScreen>
      <FlatList data={busqueda.trim() ? productosFiltrados : []} keyExtractor={(item) => `prod-${item.id}`} contentContainerStyle={styles.contentContainer}
      ListHeaderComponent={<>
        <Text style={styles.sectionLabel}>Proveedor</Text>
        <View style={styles.proveedorContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.proveedorScroll}>
            {proveedores.length === 0 ? (<View style={styles.proveedorEmpty}><Text style={styles.proveedorEmptyText}>No hay proveedores. Cargá uno desde Más → Proveedores.</Text></View>) : (
              proveedores.map((proveedor, index) => (<TouchableOpacity key={proveedor.id} onPress={() => setProveedorId(proveedor.id)} style={[styles.proveedorChip, proveedorId === proveedor.id && styles.proveedorChipActive, index < proveedores.length - 1 && { marginRight: Spacing.sm }]}><Text style={[styles.proveedorChipText, proveedorId === proveedor.id && styles.proveedorChipTextActive]}>{proveedor.nombre}</Text></TouchableOpacity>))
            )}
          </ScrollView>
        </View>

        <Text style={styles.sectionLabel}>Buscar producto</Text>
        <View style={styles.searchContainer}>
          <MaterialIcons name="search" size={22} color={Colors.onSurfaceVariant} style={styles.searchIcon} />
          <TextInput placeholder="Buscar producto..." value={busqueda} onChangeText={setBusqueda} style={styles.searchInput} placeholderTextColor={Colors.textMuted} />
        </View>
        <Text style={styles.searchResultLabel}>{busqueda.trim() ? 'Productos encontrados' : 'Ingresá texto para buscar productos'}</Text>
      </>}
      renderItem={({ item }) => (<TouchableOpacity onPress={() => agregarAlPedido(item.id, item.nombre)} style={styles.productCard}><Text style={styles.productName}>{item.nombre}</Text><Text style={styles.productStock}>Stock actual: {item.stock_actual}</Text></TouchableOpacity>)}
      ListEmptyComponent={<Text style={styles.emptyText}>{busqueda.trim() ? 'No hay productos disponibles.' : 'Aún no hay búsqueda activa.'}</Text>}
      ListFooterComponent={<>
        <Text style={styles.sectionLabel}>Detalles de la compra</Text>
        {lineas.length === 0 ? (<Text style={styles.emptyText}>No hay productos en la compra.</Text>) : (
          <View style={styles.lineasContainer}>{lineas.map((item) => (<View key={item.producto_id} style={styles.lineaCard}>
            <Text style={styles.lineaNombre}>{item.nombre}</Text>
            <View style={styles.lineaControls}>
              <TouchableOpacity onPress={() => cambiarCantidad(item.producto_id, String((parseInt(item.cantidad, 10) || 0) - 1))} style={styles.qtyBtn}><MaterialIcons name="remove" size={20} color={Colors.primary} /></TouchableOpacity>
              <TextInput keyboardType="numeric" placeholder="Cant" value={item.cantidad} onChangeText={(v) => cambiarCantidad(item.producto_id, v)} style={styles.qtyInput} placeholderTextColor={Colors.textMuted} />
              <TouchableOpacity onPress={() => cambiarCantidad(item.producto_id, String((parseInt(item.cantidad, 10) || 0) + 1))} style={styles.qtyBtn}><MaterialIcons name="add" size={20} color={Colors.primary} /></TouchableOpacity>
              <TextInput keyboardType="decimal-pad" placeholder="Costo unitario" value={item.precio_costo} onChangeText={(v) => cambiarPrecio(item.producto_id, v)} style={styles.precioInput} placeholderTextColor={Colors.textMuted} />
            </View>
            <Text style={styles.lineaSubtotal}>Subtotal: ${((parseInt(item.cantidad, 10) || 0) * (parseFloat(item.precio_costo) || 0)).toFixed(2)}</Text>
          </View>))}</View>
        )}

        <TextInput placeholder="Nro. factura (opcional)" value={nroFactura} onChangeText={setNroFactura} style={styles.input} placeholderTextColor={Colors.textMuted} />
        <TextInput placeholder="Observaciones (opcional)" value={observaciones} onChangeText={setObservaciones} multiline style={[styles.input, styles.inputMultiline]} placeholderTextColor={Colors.textMuted} />

        <View style={styles.totalContainer}><Text style={styles.totalText}>Total: ${totalCompra.toFixed(2)}</Text></View>

        <TouchableOpacity onPress={confirmarCompra} disabled={loadingCompra || lineas.length === 0} style={[styles.confirmBtn, lineas.length === 0 && styles.confirmBtnDisabled]}>
          {loadingCompra ? <ActivityIndicator color={Colors.onSecondary} /> : (<><MaterialIcons name="check-circle" size={22} color={Colors.onSecondary} /><Text style={styles.confirmBtnText}>Registrar compra</Text></>)}
        </TouchableOpacity>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </>}
    />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  contentContainer: { padding: Spacing.lg, paddingBottom: Spacing.xxl, backgroundColor: Colors.background },
  sectionLabel: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm },
  proveedorContainer: { minHeight: 56, marginBottom: Spacing.lg },
  proveedorScroll: { alignItems: 'center', paddingVertical: Spacing.xs },
  proveedorEmpty: { padding: Spacing.md, borderRadius: BorderRadius.lg, backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.primaryLight },
  proveedorEmptyText: { ...Typography.bodyMd, color: Colors.textPrimary },
  proveedorChip: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.borderSubtle },
  proveedorChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  proveedorChipText: { ...Typography.buttonSm, color: Colors.textPrimary },
  proveedorChipTextActive: { color: Colors.onPrimary },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardBg, borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.borderSubtle },
  searchIcon: { marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 16, color: Colors.textPrimary, padding: 0 },
  searchResultLabel: { ...Typography.bodySm, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.sm },
  productCard: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  productName: { ...Typography.bodyLg, fontWeight: '600', color: Colors.textPrimary },
  productStock: { ...Typography.bodySm, color: Colors.textSecondary, marginTop: Spacing.xs },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.lg, fontSize: 14 },
  lineasContainer: { marginBottom: Spacing.lg },
  lineaCard: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.cardBg, marginBottom: Spacing.cardGap, borderWidth: 1, borderColor: Colors.borderSubtle },
  lineaNombre: { ...Typography.bodyLg, fontWeight: '600', color: Colors.textPrimary, marginBottom: Spacing.sm },
  lineaControls: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  qtyBtn: { width: 36, height: 36, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceContainer, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.sm },
  qtyInput: { minWidth: 56, textAlign: 'center', marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.borderSubtle, borderRadius: BorderRadius.full, padding: Spacing.sm, fontSize: 16, color: Colors.textPrimary, backgroundColor: Colors.white },
  precioInput: { flex: 1, borderWidth: 1, borderColor: Colors.borderSubtle, borderRadius: BorderRadius.lg, padding: Spacing.sm, fontSize: 16, color: Colors.textPrimary, backgroundColor: Colors.white },
  lineaSubtotal: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  input: { borderWidth: 1, borderColor: Colors.borderSubtle, borderRadius: BorderRadius.lg, padding: Spacing.md, fontSize: 16, color: Colors.textPrimary, backgroundColor: Colors.cardBg, marginBottom: Spacing.md },
  inputMultiline: { minHeight: 80, textAlignVertical: 'top' },
  totalContainer: { marginBottom: Spacing.lg },
  totalText: { ...Typography.headlineSm, fontWeight: '700', color: Colors.textPrimary },
  confirmBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.secondary, paddingVertical: Spacing.lg, borderRadius: BorderRadius.xl, ...shadows.card },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmBtnText: { ...Typography.button, color: Colors.onSecondary, fontWeight: '600' },
  errorText: { color: Colors.danger, marginTop: Spacing.md, textAlign: 'center' },
});
