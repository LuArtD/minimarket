import { useProductosVM } from '@/viewmodels/useProductosVM';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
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

export default function ProductoDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { items, lotes, loading, error, fetchAll, fetchLotesDisponibles, updateMargen, update } = useProductosVM();

  const idNumero = id ? Number(id) : NaN;
  const producto = Number.isInteger(idNumero) ? items.find((p) => p.id === idNumero) : undefined;

  const [editandoMargen, setEditandoMargen] = useState(false);
  const [nuevoMargen, setNuevoMargen] = useState('');
  const [motivoMargen, setMotivoMargen] = useState('');
  const [editandoStockMin, setEditandoStockMin] = useState(false);
  const [nuevoStockMin, setNuevoStockMin] = useState('');

  useEffect(() => {
    fetchAll().then(() => {
      const store = useProductosVM.getState();
      const found = Number.isInteger(idNumero) ? store.items.find((p) => p.id === idNumero) : undefined;
      if (!found && store.items.length > 0) {
        console.log('[Detail] IDs disponibles:', store.items.map((p) => p.id));
      }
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
    if (isNaN(pct) || pct < 0) { Alert.alert('Error', 'Ingresá un porcentaje válido.'); return; }
    if (!Number.isInteger(idNumero)) { Alert.alert('Error', 'ID de producto inválido.'); return; }
    await updateMargen({ id: idNumero, margen_ganancia_pct: pct, motivo: motivoMargen });
    await fetchAll();
    await fetchLotesDisponibles(idNumero);
    setEditandoMargen(false);
    setMotivoMargen('');
  }

  async function guardarStockMin() {
    const min = parseFloat(nuevoStockMin);
    if (isNaN(min) || min < 0) { Alert.alert('Error', 'Ingresá un valor válido.'); return; }
    if (!Number.isInteger(idNumero)) { Alert.alert('Error', 'ID de producto inválido.'); return; }
    await update(idNumero, { stock_minimo: min });
    await fetchAll();
    setEditandoStockMin(false);
  }

  if (id && !Number.isInteger(idNumero)) return <Text style={styles.errorText}>ID inválido: {id}</Text>;
  if (loading || (!producto && items.length === 0)) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;
  if (!producto) return <Text style={styles.errorText}>Producto no encontrado. ID: {id}</Text>;

  const stockBajo = producto.stock_actual <= producto.stock_minimo;

  return (
    <SafeScreen>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.title}>{producto.nombre}</Text>
        <Text style={styles.description}>{producto.descripcion ?? 'Sin descripción'}</Text>

        {/* Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoIconBg}>
            <MaterialIcons name="attach-money" size={20} color={Colors.primary} />
          </View>
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Precio de venta</Text>
            <Text style={styles.infoValue}>${producto.precio_venta.toFixed(2)}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <View style={styles.infoIconBg}>
            <MaterialIcons name="inventory" size={20} color={Colors.primary} />
          </View>
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Stock actual</Text>
            <Text style={styles.infoValue}>{producto.stock_actual}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <View style={[styles.infoIconBg, { backgroundColor: stockBajo ? Colors.dangerLight : Colors.primaryLight }]}>
            <MaterialIcons name="warning" size={20} color={stockBajo ? Colors.danger : Colors.primary} />
          </View>
          <View style={styles.infoText}>
            <Text style={[styles.infoLabel, stockBajo && { color: Colors.danger }]}>Stock mínimo</Text>
            <Text style={[styles.infoValue, stockBajo && { color: Colors.danger }]}>{producto.stock_minimo}</Text>
          </View>
        </View>
      </View>

      {/* Margen */}
      <View style={[styles.sectionCard, styles.margenCard]}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="trending-up" size={20} color={Colors.secondary} />
          <Text style={styles.sectionTitle}>Margen de ganancia</Text>
        </View>
        {editandoMargen ? (
          <View>
            <TextInput value={nuevoMargen} onChangeText={setNuevoMargen} keyboardType="decimal-pad" placeholder="Nuevo margen %" style={styles.input} placeholderTextColor={Colors.textMuted} />
            <TextInput value={motivoMargen} onChangeText={setMotivoMargen} placeholder="Motivo del cambio (opcional)" style={[styles.input, styles.inputMargin]} placeholderTextColor={Colors.textMuted} />
            <View style={styles.editButtons}>
              <TouchableOpacity onPress={guardarMargen} style={[styles.editBtn, styles.editBtnSave]}>
                <MaterialIcons name="check" size={18} color={Colors.onPrimary} />
                <Text style={styles.editBtnSaveText}>Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEditandoMargen(false)} style={[styles.editBtn, styles.editBtnCancel]}>
                <Text style={styles.editBtnText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.editableRow}>
            <Text style={styles.editableValue}>Margen actual: <Text style={styles.editableValueBold}>{producto.margen_ganancia_pct}%</Text></Text>
            <TouchableOpacity onPress={() => setEditandoMargen(true)} style={styles.editBtnSmall}>
              <MaterialIcons name="edit" size={16} color={Colors.onPrimary} />
              <Text style={styles.editBtnSmallText}>Editar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Stock mínimo */}
      <View style={[styles.sectionCard, styles.stockMinCard]}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="notifications" size={20} color={Colors.tertiary} />
          <Text style={styles.sectionTitle}>Stock mínimo</Text>
        </View>
        {editandoStockMin ? (
          <View>
            <TextInput value={nuevoStockMin} onChangeText={setNuevoStockMin} keyboardType="decimal-pad" placeholder="Nuevo stock mínimo" style={styles.input} placeholderTextColor={Colors.textMuted} />
            <View style={styles.editButtons}>
              <TouchableOpacity onPress={guardarStockMin} style={[styles.editBtn, { backgroundColor: Colors.tertiaryContainer }]}>
                <MaterialIcons name="check" size={18} color={Colors.onTertiary} />
                <Text style={styles.editBtnSaveText}>Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEditandoStockMin(false)} style={[styles.editBtn, styles.editBtnCancel]}>
                <Text style={styles.editBtnText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.editableRow}>
            <Text style={styles.editableValue}>Mínimo: <Text style={styles.editableValueBold}>{producto.stock_minimo}</Text></Text>
            <TouchableOpacity onPress={() => setEditandoStockMin(true)} style={[styles.editBtnSmall, { backgroundColor: Colors.tertiaryContainer }]}>
              <MaterialIcons name="edit" size={16} color={Colors.onTertiary} />
              <Text style={styles.editBtnSmallText}>Editar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Lotes FIFO */}
      <Text style={styles.sectionHeaderMain}>Lotes activos (FIFO)</Text>
      {lotes.length === 0 ? (
        <Text style={styles.emptyText}>Sin lotes disponibles.</Text>
      ) : (
        <FlatList
          data={lotes}
          keyExtractor={(item) => `lote-${item.lote_id}`}
          scrollEnabled={false}
          renderItem={({ item, index }) => {
            const isFirst = index === 0;
            const vendido = item.cantidad_original - item.cantidad_restante;
            const pctVendido = item.cantidad_original > 0 ? ((vendido / item.cantidad_original) * 100).toFixed(0) : '0';
            const isAgotado = item.cantidad_restante <= 0;
            return (
              <View style={[styles.loteCard, isFirst ? styles.loteCardActive : styles.loteCardDefault]}>
                <View style={styles.loteHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                    {isFirst && <MaterialIcons name="fiber-manual-record" size={12} color={Colors.primary} />}
                    <Text style={[styles.loteLabel, isFirst && { color: Colors.primary }]}>
                      {isFirst ? 'Siguiente en vender' : `Lote #${item.lote_id}`}
                    </Text>
                  </View>
                  <View style={[styles.loteBadge, { backgroundColor: isAgotado ? Colors.dangerLight : Colors.secondaryLight }]}>
                    <Text style={[styles.loteBadgeText, { color: isAgotado ? Colors.danger : Colors.secondary }]}>
                      {isAgotado ? 'AGOTADO' : 'EN CURSO'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.loteInfo}>Fecha: {item.fecha_compra?.substring(0, 10)} | Proveedor: {item.proveedor}</Text>
                <View style={styles.loteStats}>
                  <View style={styles.loteStat}><Text style={styles.loteStatLabel}>Original</Text><Text style={styles.loteStatValue}>{item.cantidad_original}</Text></View>
                  <View style={styles.loteStat}><Text style={styles.loteStatLabel}>Vendido</Text><Text style={styles.loteStatValue}>{vendido}</Text></View>
                  <View style={styles.loteStat}><Text style={styles.loteStatLabel}>Restante</Text><Text style={styles.loteStatValue}>{item.cantidad_restante}</Text></View>
                </View>
                <View style={styles.loteStats}>
                  <View style={styles.loteStat}><Text style={styles.loteStatLabel}>Costo</Text><Text style={styles.loteStatValue}>${item.precio_costo.toFixed(2)}</Text></View>
                  <View style={styles.loteStat}><Text style={styles.loteStatLabel}>Venta</Text><Text style={styles.loteStatValue}>${item.precio_venta_lote.toFixed(2)}</Text></View>
                  <View style={styles.loteStat}><Text style={styles.loteStatLabel}>% Vendido</Text><Text style={styles.loteStatValue}>{pctVendido}%</Text></View>
                </View>
              </View>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.cardGap }} />}
        />
      )}

      {/* Nav link */}
      <TouchableOpacity onPress={() => router.push('/(tabs)/mas/historial-margenes' as any)} style={styles.navLink}>
        <Text style={styles.navLinkText}>Ver historial de cambios de margen</Text>
        <MaterialIcons name="chevron-right" size={20} color={Colors.outline} />
      </TouchableOpacity>
    </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg },
  title: { ...Typography.headlineMd, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.xs },
  description: { ...Typography.bodyMd, color: Colors.textSecondary, marginBottom: Spacing.lg },
  infoCard: { backgroundColor: Colors.white, padding: Spacing.lg, borderRadius: BorderRadius.xl, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.md },
  infoIconBg: { width: 40, height: 40, borderRadius: BorderRadius.lg, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  infoText: { flex: 1 },
  infoLabel: { ...Typography.bodySm, color: Colors.textSecondary },
  infoValue: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary },
  sectionCard: { padding: Spacing.lg, borderRadius: BorderRadius.xl, marginBottom: Spacing.md, borderWidth: 1, ...shadows.card },
  margenCard: { backgroundColor: Colors.secondaryLight, borderColor: Colors.secondaryContainer },
  stockMinCard: { backgroundColor: Colors.warningLight, borderColor: Colors.tertiaryFixed },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  sectionTitle: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary },
  input: { borderWidth: 1, borderColor: Colors.borderSubtle, borderRadius: BorderRadius.lg, padding: Spacing.md, fontSize: 16, color: Colors.textPrimary, backgroundColor: Colors.white },
  inputMargin: { marginTop: Spacing.sm },
  editButtons: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flex: 1, padding: Spacing.md, borderRadius: BorderRadius.lg, justifyContent: 'center' },
  editBtnSave: { backgroundColor: Colors.secondary },
  editBtnCancel: { backgroundColor: Colors.cardBg },
  editBtnSaveText: { ...Typography.buttonSm, color: Colors.onPrimary, fontWeight: '600' },
  editBtnText: { ...Typography.buttonSm, color: Colors.textPrimary, fontWeight: '600' },
  editableRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  editableValue: { ...Typography.bodyMd, color: Colors.textSecondary },
  editableValueBold: { fontWeight: '700', color: Colors.textPrimary },
  editBtnSmall: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.lg, backgroundColor: Colors.secondary },
  editBtnSmallText: { ...Typography.buttonSm, color: Colors.onPrimary, fontWeight: '600' },
  sectionHeaderMain: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  loteCard: { padding: Spacing.lg, borderRadius: BorderRadius.xl, borderWidth: 1, borderLeftWidth: 4 },
  loteCardActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary, borderLeftColor: Colors.primary },
  loteCardDefault: { backgroundColor: Colors.white, borderColor: Colors.borderSubtle, borderLeftColor: Colors.borderSubtle },
  loteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  loteLabel: { ...Typography.bodySm, fontWeight: '600', color: Colors.textSecondary },
  loteBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  loteBadgeText: { ...Typography.labelSm, fontWeight: '700' },
  loteInfo: { ...Typography.bodySm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  loteStats: { flexDirection: 'row', marginTop: Spacing.xs },
  loteStat: { flex: 1 },
  loteStatLabel: { ...Typography.labelSm, color: Colors.textMuted },
  loteStatValue: { ...Typography.bodySm, fontWeight: '600', color: Colors.textPrimary },
  navLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.lg, backgroundColor: Colors.white, borderRadius: BorderRadius.xl, marginBottom: Spacing.xxl, marginTop: Spacing.md, borderWidth: 1, borderColor: Colors.borderSubtle, gap: Spacing.sm },
  navLinkText: { ...Typography.bodyMd, fontWeight: '600', color: Colors.primary },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.lg, marginBottom: Spacing.md, fontSize: 14 },
});
