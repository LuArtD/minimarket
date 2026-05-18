import { useCategoriasVM } from '@/viewmodels/useCategoriasVM';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

export default function CategoriasScreen() {
  const router = useRouter();
  const { items, loading, error, fetchAll, create, update, remove } = useCategoriasVM();
  const [modalVisible, setModalVisible] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  useEffect(() => { fetchAll(); }, []);

  function abrirCrear() { setEditandoId(null); setNombre(''); setDescripcion(''); setModalVisible(true); }
  function abrirEditar(item: any) { setEditandoId(item.id); setNombre(item.nombre); setDescripcion(item.descripcion ?? ''); setModalVisible(true); }

  async function guardar() {
    if (!nombre.trim()) { Alert.alert('Error', 'El nombre es obligatorio.'); return; }
    try {
      if (editandoId !== null) await update(editandoId, { nombre: nombre.trim(), descripcion: descripcion.trim() || null });
      else await create({ nombre: nombre.trim(), descripcion: descripcion.trim() || null });
      setModalVisible(false);
    } catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo guardar.'); }
  }

  function confirmarEliminar(id: number, nombreCat: string) {
    Alert.alert('Eliminar categoría', `¿Estás seguro de eliminar "${nombreCat}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { try { await remove(id); } catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo eliminar.'); } } },
    ]);
  }

  if (loading) return <ActivityIndicator style={{ flex: 1, backgroundColor: Colors.background }} size="large" color={Colors.primary} />;
  if (error) return <Text style={styles.errorText}>{error}</Text>;

  return (
    <SafeScreen style={styles.container}>
      <TouchableOpacity onPress={abrirCrear} style={styles.btnNuevo}>
        <MaterialIcons name="add-circle" size={22} color={Colors.onPrimary} />
        <Text style={styles.btnNuevoText}>Nueva categoría</Text>
      </TouchableOpacity>

      <FlatList data={items} keyExtractor={(item) => `cat-${item.id}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay categorías registradas.</Text>} renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardNombre}>{item.nombre}</Text>
            {item.descripcion && <Text style={styles.cardDesc}>{item.descripcion}</Text>}
            <Text style={styles.cardEstado}>{item.activa === 1 ? 'Activa' : 'Inactiva'}</Text>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity onPress={() => abrirEditar(item)} style={[styles.btnAction, styles.btnEdit]}>
              <MaterialIcons name="edit" size={16} color={Colors.primary} />
              <Text style={[styles.btnActionText, { color: Colors.primary }]}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => confirmarEliminar(item.id, item.nombre)} style={[styles.btnAction, styles.btnDelete]}>
              <MaterialIcons name="delete" size={16} color={Colors.danger} />
              <Text style={[styles.btnActionText, { color: Colors.danger }]}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )} ItemSeparatorComponent={() => <View style={{ height: Spacing.cardGap }} />} />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editandoId !== null ? 'Editar categoría' : 'Nueva categoría'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalClose}><MaterialIcons name="close" size={24} color={Colors.textSecondary} /></TouchableOpacity>
            </View>
            <Text style={styles.label}>Nombre</Text>
            <TextInput value={nombre} onChangeText={setNombre} placeholder="Ej: Bebidas" style={styles.input} placeholderTextColor={Colors.textMuted} autoFocus />
            <Text style={styles.label}>Descripción (opcional)</Text>
            <TextInput value={descripcion} onChangeText={setDescripcion} placeholder="Ej: Refrescos, agua, jugos" style={[styles.input, styles.inputMultiline]} placeholderTextColor={Colors.textMuted} multiline numberOfLines={3} />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.modalBtn, styles.modalBtnCancel]}><Text style={styles.modalBtnText}>Cancelar</Text></TouchableOpacity>
              <TouchableOpacity onPress={guardar} style={[styles.modalBtn, styles.modalBtnSave]}><MaterialIcons name="check" size={18} color={Colors.onPrimary} /><Text style={[styles.modalBtnText, styles.modalBtnSaveText]}>Guardar</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, backgroundColor: Colors.background },
  btnNuevo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingVertical: Spacing.lg, borderRadius: BorderRadius.xl, marginBottom: Spacing.lg },
  btnNuevoText: { ...Typography.button, color: Colors.onPrimary },
  card: { padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  cardNombre: { ...Typography.bodyLg, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.xs },
  cardDesc: { ...Typography.bodyMd, color: Colors.textSecondary, marginBottom: Spacing.xs },
  cardEstado: { ...Typography.bodySm, color: Colors.textMuted },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: Spacing.md, gap: Spacing.sm },
  btnAction: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg, backgroundColor: Colors.cardBg },
  btnEdit: { backgroundColor: Colors.primaryLight },
  btnDelete: { backgroundColor: Colors.dangerLight },
  btnActionText: { ...Typography.buttonSm, fontWeight: '600' },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl, fontSize: 14 },
  errorText: { padding: Spacing.lg, color: Colors.danger },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius.xl * 1.5, borderTopRightRadius: BorderRadius.xl * 1.5, padding: Spacing.xl, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  modalTitle: { ...Typography.headlineMd, fontWeight: '700', color: Colors.textPrimary },
  modalClose: { padding: Spacing.sm },
  label: { ...Typography.bodySm, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.md },
  input: { borderWidth: 1, borderColor: Colors.borderSubtle, borderRadius: BorderRadius.lg, padding: Spacing.md, fontSize: 16, color: Colors.textPrimary, backgroundColor: Colors.cardBg },
  inputMultiline: { minHeight: 80, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md, marginTop: Spacing.lg },
  modalBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.lg },
  modalBtnCancel: { backgroundColor: Colors.cardBg },
  modalBtnSave: { backgroundColor: Colors.primary },
  modalBtnText: { ...Typography.buttonSm, fontWeight: '600' },
  modalBtnSaveText: { color: Colors.onPrimary },
});
