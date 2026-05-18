import { useProveedoresVM } from '@/viewmodels/useProveedoresVM';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

export default function ProveedoresScreen() {
  const router = useRouter();
  const { items, loading, error, fetchAll, create, update, remove } = useProveedoresVM();
  const [modalVisible, setModalVisible] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');

  useEffect(() => { fetchAll(); }, []);

  function abrirCrear() { setEditandoId(null); setNombre(''); setContacto(''); setTelefono(''); setEmail(''); setDireccion(''); setModalVisible(true); }
  function abrirEditar(item: any) { setEditandoId(item.id); setNombre(item.nombre); setContacto(item.contacto ?? ''); setTelefono(item.telefono ?? ''); setEmail(item.email ?? ''); setDireccion(item.direccion ?? ''); setModalVisible(true); }

  async function guardar() {
    if (!nombre.trim()) { Alert.alert('Error', 'El nombre es obligatorio.'); return; }
    try {
      const data = { nombre: nombre.trim(), contacto: contacto.trim() || null, telefono: telefono.trim() || null, email: email.trim() || null, direccion: direccion.trim() || null };
      if (editandoId !== null) await update(editandoId, data); else await create(data);
      setModalVisible(false);
    } catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo guardar.'); }
  }

  function confirmarEliminar(id: number, nombreProv: string) {
    Alert.alert('Eliminar proveedor', `¿Estás seguro de eliminar "${nombreProv}"?`, [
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
        <Text style={styles.btnNuevoText}>Nuevo proveedor</Text>
      </TouchableOpacity>

      <FlatList data={items} keyExtractor={(item) => `prov-${item.id}`} ListEmptyComponent={<Text style={styles.emptyText}>No hay proveedores registrados.</Text>} renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardNombre}>{item.nombre}</Text>
            {item.contacto && <Text style={styles.cardInfo}>Contacto: {item.contacto}</Text>}
            {item.telefono && <Text style={styles.cardInfo}>Tel: {item.telefono}</Text>}
            {item.email && <Text style={styles.cardInfo}>Email: {item.email}</Text>}
            {item.direccion && <Text style={styles.cardInfo}>Dir: {item.direccion}</Text>}
            <Text style={styles.cardEstado}>{item.activo === 1 ? 'Activo' : 'Inactivo'}</Text>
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
              <Text style={styles.modalTitle}>{editandoId !== null ? 'Editar proveedor' : 'Nuevo proveedor'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalClose}><MaterialIcons name="close" size={24} color={Colors.textSecondary} /></TouchableOpacity>
            </View>
            <Text style={styles.label}>Nombre *</Text>
            <TextInput value={nombre} onChangeText={setNombre} placeholder="Ej: Distribuidor Central" style={styles.input} placeholderTextColor={Colors.textMuted} autoFocus />
            <Text style={styles.label}>Contacto</Text>
            <TextInput value={contacto} onChangeText={setContacto} placeholder="Nombre del contacto" style={styles.input} placeholderTextColor={Colors.textMuted} />
            <Text style={styles.label}>Teléfono</Text>
            <TextInput value={telefono} onChangeText={setTelefono} placeholder="555-1234" style={styles.input} placeholderTextColor={Colors.textMuted} keyboardType="phone-pad" />
            <Text style={styles.label}>Email</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="email@ejemplo.com" style={styles.input} placeholderTextColor={Colors.textMuted} keyboardType="email-address" autoCapitalize="none" />
            <Text style={styles.label}>Dirección</Text>
            <TextInput value={direccion} onChangeText={setDireccion} placeholder="Dirección del proveedor" style={[styles.input, styles.inputMultiline]} placeholderTextColor={Colors.textMuted} multiline numberOfLines={2} />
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
  cardInfo: { ...Typography.bodyMd, color: Colors.textSecondary, marginBottom: Spacing.xs },
  cardEstado: { ...Typography.bodySm, color: Colors.textMuted, marginTop: Spacing.xs },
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
  inputMultiline: { minHeight: 60, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md, marginTop: Spacing.lg },
  modalBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.lg },
  modalBtnCancel: { backgroundColor: Colors.cardBg },
  modalBtnSave: { backgroundColor: Colors.primary },
  modalBtnText: { ...Typography.buttonSm, fontWeight: '600' },
  modalBtnSaveText: { color: Colors.onPrimary },
});
