import { useCategoriasVM } from '@/viewmodels/useCategoriasVM';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

export default function ProductosScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { stockAlertas, loading, error, fetchStockAlertas, create } = useProductosVM();
  const { items: categorias, fetchAll: fetchCategorias } = useCategoriasVM();
  const [busqueda, setBusqueda] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [precioVenta, setPrecioVenta] = useState('');
  const [margen, setMargen] = useState('');
  const [stockMinimo, setStockMinimo] = useState('');

  useEffect(() => {
    if (!isFocused) return;
    fetchStockAlertas();
    fetchCategorias();
  }, [isFocused]);

  const productosFiltrados = stockAlertas.filter((p: any) =>
    p.producto.toLowerCase().includes(busqueda.toLowerCase())
  );

  function abrirCrear() {
    setNombre('');
    setDescripcion('');
    setCategoriaId(null);
    setPrecioVenta('');
    setMargen('');
    setStockMinimo('');
    setModalVisible(true);
  }

  async function guardarProducto() {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio.');
      return;
    }
    if (!categoriaId) {
      Alert.alert('Error', 'Seleccioná una categoría.');
      return;
    }

    try {
      await create({
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        categoria_id: categoriaId,
        precio_venta: parseFloat(precioVenta) || 0,
        margen_ganancia_pct: parseFloat(margen) || 0,
        stock_minimo: parseFloat(stockMinimo) || 0,
      });
      setModalVisible(false);
      Alert.alert('Éxito', 'Producto creado correctamente.');
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo crear el producto.');
    }
  }

  if (loading) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen>
      {/* New Product Button */}
      <TouchableOpacity onPress={abrirCrear} style={styles.btnNuevo}>
        <MaterialIcons name="add-circle" size={22} color={Colors.onSecondary} />
        <Text style={styles.btnNuevoText}>Nuevo producto</Text>
      </TouchableOpacity>

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={22} color={Colors.onSurfaceVariant} style={styles.searchIcon} />
        <TextInput
          placeholder="Buscar producto..."
          value={busqueda}
          onChangeText={setBusqueda}
          style={styles.searchInput}
          placeholderTextColor={Colors.textMuted}
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/inventario/reposicion' as any)}
          style={[styles.quickActionBtn, { backgroundColor: Colors.warningLight }]}
        >
          <MaterialIcons name="warning" size={18} color={Colors.tertiary} />
          <Text style={styles.quickActionText}>Reponer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/inventario/ajuste' as any)}
          style={[styles.quickActionBtn, { backgroundColor: Colors.surfaceContainerHigh }]}
        >
          <MaterialIcons name="edit-note" size={18} color={Colors.primary} />
          <Text style={styles.quickActionText}>Ajuste</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/inventario/lotes' as any)}
          style={[styles.quickActionBtn, { backgroundColor: Colors.primaryLight }]}
        >
          <MaterialIcons name="inventory-2" size={18} color={Colors.primary} />
          <Text style={styles.quickActionText}>Lotes</Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      <FlatList
        data={productosFiltrados}
        keyExtractor={(item: any) => `prod-${item.id}`}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay productos.</Text>}
        renderItem={({ item }: any) => {
          const needsRestock = item.estado_stock === 'REPONER';
          return (
            <TouchableOpacity
              onPress={() => router.push(`/(tabs)/inventario/${item.id}` as any)}
              style={styles.productCard}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{item.producto}</Text>
                <Text style={styles.productCategory}>{item.categoria}</Text>
                <Text style={styles.productInfo}>
                  Stock: {item.stock_actual} | Mín: {item.stock_minimo} | ${item.precio_venta?.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: needsRestock ? Colors.dangerLight : Colors.secondaryLight }]}>
                <Text style={[styles.badgeText, { color: needsRestock ? Colors.danger : Colors.secondary }]}>
                  {item.estado_stock}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.cardGap }} />}
      />

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo producto</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalClose}>
                <MaterialIcons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Nombre *</Text>
              <TextInput value={nombre} onChangeText={setNombre} placeholder="Ej: Agua mineral 500ml" style={styles.input} placeholderTextColor={Colors.textMuted} autoFocus />

              <Text style={styles.label}>Descripción</Text>
              <TextInput value={descripcion} onChangeText={setDescripcion} placeholder="Opcional" style={[styles.input, styles.inputMultiline]} placeholderTextColor={Colors.textMuted} multiline />

              <Text style={styles.label}>Categoría *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {categorias.map((cat) => (
                  <TouchableOpacity key={cat.id} onPress={() => setCategoriaId(cat.id)} style={[styles.categoryChip, categoriaId === cat.id && styles.categoryChipActive]}>
                    <Text style={[styles.categoryChipText, categoriaId === cat.id && styles.categoryChipTextActive]}>{cat.nombre}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Precio de venta</Text>
              <TextInput value={precioVenta} onChangeText={setPrecioVenta} placeholder="0 (se calcula con la compra)" keyboardType="decimal-pad" style={styles.input} placeholderTextColor={Colors.textMuted} />

              <Text style={styles.label}>Margen de ganancia (%)</Text>
              <TextInput value={margen} onChangeText={setMargen} placeholder="30" keyboardType="decimal-pad" style={styles.input} placeholderTextColor={Colors.textMuted} />

              <Text style={styles.label}>Stock mínimo</Text>
              <TextInput value={stockMinimo} onChangeText={setStockMinimo} placeholder="10" keyboardType="decimal-pad" style={styles.input} placeholderTextColor={Colors.textMuted} />
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.modalBtn, styles.modalBtnCancel]}>
                <Text style={styles.modalBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={guardarProducto} style={[styles.modalBtn, styles.modalBtnSave]}>
                <MaterialIcons name="check" size={18} color={Colors.onPrimary} />
                <Text style={[styles.modalBtnText, styles.modalBtnSaveText]}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg },
  btnNuevo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.secondary, paddingVertical: Spacing.lg, borderRadius: BorderRadius.xl, marginBottom: Spacing.md },
  btnNuevoText: { ...Typography.button, color: Colors.onSecondary },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardBg, borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.borderSubtle },
  searchIcon: { marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 16, color: Colors.textPrimary, padding: 0 },
  quickActions: { flexDirection: 'row', marginBottom: Spacing.md, gap: Spacing.sm },
  quickActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg },
  quickActionText: { ...Typography.buttonSm, fontWeight: '600', color: Colors.textPrimary },
  productCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  productName: { ...Typography.bodyLg, fontWeight: '600', color: Colors.textPrimary },
  productCategory: { ...Typography.bodySm, color: Colors.textSecondary, marginTop: Spacing.xs },
  productInfo: { ...Typography.bodySm, color: Colors.textSecondary, marginTop: Spacing.xs },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  badgeText: { ...Typography.labelSm, fontWeight: '700' },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius.xl * 1.5, borderTopRightRadius: BorderRadius.xl * 1.5, padding: Spacing.xl, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  modalTitle: { ...Typography.headlineMd, fontWeight: '700', color: Colors.textPrimary },
  modalClose: { padding: Spacing.sm },
  label: { ...Typography.bodySm, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.md },
  input: { borderWidth: 1, borderColor: Colors.borderSubtle, borderRadius: BorderRadius.lg, padding: Spacing.md, fontSize: 16, color: Colors.textPrimary, backgroundColor: Colors.cardBg },
  inputMultiline: { minHeight: 60, textAlignVertical: 'top' },
  categoryScroll: { marginBottom: Spacing.md },
  categoryChip: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, marginRight: Spacing.sm, backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.borderSubtle },
  categoryChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  categoryChipText: { ...Typography.buttonSm, color: Colors.textPrimary },
  categoryChipTextActive: { color: Colors.onPrimary },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md, marginTop: Spacing.lg },
  modalBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.lg },
  modalBtnCancel: { backgroundColor: Colors.cardBg },
  modalBtnSave: { backgroundColor: Colors.primary },
  modalBtnText: { ...Typography.buttonSm, fontWeight: '600' },
  modalBtnSaveText: { color: Colors.onPrimary },
});
