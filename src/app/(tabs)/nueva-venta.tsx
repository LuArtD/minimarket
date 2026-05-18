import { MetodoPago } from '@/models/Producto';
import { VentaItemRequest } from '@/services/FifoService';
import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useVentasVM } from '@/viewmodels/useVentasVM';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

interface ItemCarrito {
  producto_id: number;
  nombre: string;
  precio_venta: number;
  cantidad: number;
}

export default function NuevaVentaScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { items: productos, loading: loadingProductos, fetchAll } = useProductosVM();
  const { createWithItems, loading: loadingVenta, error } = useVentasVM();

  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('efectivo');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    if (!isFocused) return;
    fetchAll();
  }, [isFocused]);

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
      Alert.alert('✅ Venta registrada', `Venta #${id} por $${totalCarrito.toFixed(2)}`);
    } else {
      Alert.alert('Error', error ?? 'No se pudo registrar la venta.');
    }
  }

  if (loadingProductos) {
    return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  }

  return (
    <SafeScreen>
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

      {/* Product results */}
      {busqueda.length > 0 && (
        <FlatList
          data={productosFiltrados.slice(0, 5)}
          keyExtractor={(item) => `prod-${item.id}`}
          style={styles.productList}
          ListEmptyComponent={<Text style={styles.emptyText}>No se encontraron productos.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => agregarAlCarrito(item.id, item.nombre, item.precio_venta, item.stock_actual)}
              style={styles.productCard}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{item.nombre}</Text>
                <View style={styles.productMeta}>
                  <View style={[styles.stockBadge, { backgroundColor: item.stock_actual > 0 ? Colors.secondaryLight : Colors.dangerLight }]}>
                    <Text style={[styles.stockBadgeText, { color: item.stock_actual > 0 ? Colors.secondary : Colors.danger }]}>
                      STOCK: {item.stock_actual}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.productRight}>
                <Text style={styles.productPrice}>${item.precio_venta.toFixed(2)}</Text>
                <MaterialIcons name="add-circle" size={24} color={Colors.primary} />
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Cart */}
      <View style={styles.cartSection}>
        <View style={styles.cartHeader}>
          <Text style={styles.cartTitle}>Carrito ({carrito.length} items)</Text>
          {carrito.length > 0 && (
            <TouchableOpacity onPress={() => setCarrito([])} style={styles.clearCartBtn}>
              <MaterialIcons name="delete" size={16} color={Colors.danger} />
              <Text style={styles.clearCartText}>Vaciar</Text>
            </TouchableOpacity>
          )}
        </View>

        {carrito.length > 0 && (
          <View style={styles.cartList}>
            {carrito.map((item) => (
              <View key={item.producto_id} style={styles.cartItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cartItemName}>{item.nombre}</Text>
                  <Text style={styles.cartItemPrice}>${item.precio_venta.toFixed(2)} c/u</Text>
                </View>
                <View style={styles.cartItemRight}>
                  <View style={styles.qtyControls}>
                    <TouchableOpacity onPress={() => cambiarCantidad(item.producto_id, item.cantidad - 1)} style={styles.qtyBtn}>
                      <MaterialIcons name="remove" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.cantidad}</Text>
                    <TouchableOpacity onPress={() => cambiarCantidad(item.producto_id, item.cantidad + 1)} style={styles.qtyBtn}>
                      <MaterialIcons name="add" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.cartItemTotal}>${(item.precio_venta * item.cantidad).toFixed(2)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
        {carrito.length === 0 && (
          <Text style={styles.emptyText}>Carrito vacío.</Text>
        )}
      </View>

      {/* Payment & Total */}
      <View style={styles.paymentSection}>
        <Text style={styles.paymentLabel}>MÉTODO DE PAGO</Text>
        <View style={styles.metodoPagoRow}>
          {([
            { key: 'efectivo', icon: 'payments' as const, label: 'Efectivo' },
            { key: 'tarjeta', icon: 'credit-card' as const, label: 'Tarjeta' },
            { key: 'transferencia', icon: 'account-balance' as const, label: 'Transferencia' },
          ]).map((m) => (
            <TouchableOpacity
              key={m.key}
              onPress={() => setMetodoPago(m.key as MetodoPago)}
              style={[
                styles.metodoPagoChip,
                metodoPago === m.key && styles.metodoPagoChipActive,
              ]}
            >
              <MaterialIcons name={m.icon} size={18} color={metodoPago === m.key ? Colors.onPrimary : Colors.primary} />
              <Text style={[
                styles.metodoPagoText,
                metodoPago === m.key && styles.metodoPagoTextActive,
              ]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>TOTAL A PAGAR</Text>
            <Text style={styles.totalValue}>${totalCarrito.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            onPress={confirmarVenta}
            disabled={loadingVenta || carrito.length === 0}
            style={[styles.confirmBtn, carrito.length === 0 && styles.confirmBtnDisabled]}
          >
            {loadingVenta ? (
              <ActivityIndicator color={Colors.onSecondary} />
            ) : (
              <>
                <MaterialIcons name="check-circle" size={22} color={Colors.onSecondary} />
                <Text style={styles.confirmBtnText}>Confirmar Venta</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.lg },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardBg, borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginBottom: Spacing.md, ...shadows.card },
  searchIcon: { marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 16, color: Colors.textPrimary, padding: 0 },
  productList: { maxHeight: 200, marginBottom: Spacing.md },
  productCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.lg, borderRadius: BorderRadius.xl, marginBottom: Spacing.cardGap, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  productName: { ...Typography.bodyLg, fontWeight: '600', color: Colors.textPrimary },
  productMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
  stockBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
  stockBadgeText: { ...Typography.labelSm, fontWeight: '700' },
  productRight: { alignItems: 'flex-end', gap: Spacing.xs },
  productPrice: { ...Typography.labelSm, fontWeight: '600', color: Colors.primary },
  cartSection: { marginBottom: Spacing.md },
  cartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.sm, marginBottom: Spacing.sm },
  cartTitle: { ...Typography.headlineSm, fontWeight: '700', color: Colors.textPrimary },
  clearCartBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  clearCartText: { ...Typography.labelSm, fontWeight: '600', color: Colors.danger },
  cartList: { backgroundColor: Colors.white, padding: Spacing.sm, borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  cartItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, backgroundColor: Colors.cardBg, borderRadius: BorderRadius.lg, marginBottom: Spacing.cardGap },
  cartItemName: { ...Typography.bodyMd, fontWeight: '600', color: Colors.textPrimary },
  cartItemPrice: { ...Typography.labelSm, color: Colors.textMuted, marginTop: Spacing.xs },
  cartItemRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  qtyControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainer, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.xs },
  qtyBtn: { padding: Spacing.xs },
  qtyText: { ...Typography.labelSm, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: Spacing.sm, minWidth: 24, textAlign: 'center' },
  cartItemTotal: { ...Typography.labelSm, fontWeight: '700', color: Colors.textPrimary, width: 56, textAlign: 'right' },
  paymentSection: { backgroundColor: Colors.primaryLight, padding: Spacing.xl, borderRadius: BorderRadius.xl * 1.5, gap: Spacing.sectionMargin, ...shadows.card },
  paymentLabel: { ...Typography.labelSm, fontWeight: '600', color: Colors.primary, textTransform: 'uppercase' },
  metodoPagoRow: { flexDirection: 'row', gap: Spacing.sm },
  metodoPagoChip: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.primary, backgroundColor: 'rgba(255,255,255,0.5)' },
  metodoPagoChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  metodoPagoText: { ...Typography.buttonSm, color: Colors.primary },
  metodoPagoTextActive: { color: Colors.onPrimary },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: 'rgba(0,74,198,0.2)', paddingTop: Spacing.lg },
  totalLabel: { ...Typography.labelSm, fontWeight: '600', color: Colors.primary, textTransform: 'uppercase' },
  totalValue: { ...Typography.kpiValue, color: Colors.textPrimary },
  confirmBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.secondary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg, borderRadius: BorderRadius.xl, ...shadows.card },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmBtnText: { ...Typography.button, color: Colors.onSecondary },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.lg, fontSize: 14 },
});
