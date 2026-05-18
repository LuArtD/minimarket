import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, shadows } from '@/theme';
import { SafeScreen } from '@/components/SafeScreen';

const MENU_ITEMS = [
  { id: 'reportes', label: 'Reportes', icon: 'bar-chart' as const, route: '/(tabs)/mas/reportes', disabled: false },
  { id: 'margenes', label: 'Márgenes de productos', icon: 'trending-up' as const, route: '/(tabs)/mas/margenes', disabled: false },
  { id: 'inventario-valor', label: 'Valor del inventario', icon: 'account-balance' as const, route: '/(tabs)/mas/inventario-valor', disabled: false },
  { id: 'categorias', label: 'Categorías', icon: 'label' as const, route: '/(tabs)/mas/categorias', disabled: false },
  { id: 'proveedores', label: 'Proveedores', icon: 'local-shipping' as const, route: '/(tabs)/mas/proveedores', disabled: false },
  { id: 'historial-margenes', label: 'Historial de márgenes', icon: 'history' as const, route: '/(tabs)/mas/historial-margenes', disabled: false },
];

export default function MasScreen() {
  const router = useRouter();

  return (
    <SafeScreen style={styles.container}>
      <Text style={styles.title}>Más opciones</Text>

      <FlatList
        data={MENU_ITEMS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => !item.disabled && router.push(item.route as any)}
            style={[styles.menuItem, item.disabled && styles.menuItemDisabled]}
            disabled={item.disabled}
          >
            <View style={[styles.menuIconBg, { backgroundColor: Colors.primaryLight }]}>
              <MaterialIcons name={item.icon} size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuLabel, item.disabled && styles.menuLabelDisabled]}>
                {item.label}
              </Text>
              {item.disabled && <Text style={styles.menuProximamente}>Próximamente</Text>}
            </View>
            {!item.disabled && <MaterialIcons name="chevron-right" size={20} color={Colors.outline} />}
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.cardGap }} />}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, backgroundColor: Colors.background },
  title: { ...Typography.headlineMd, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.lg },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.xl, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.borderSubtle, ...shadows.card },
  menuItemDisabled: { opacity: 0.6 },
  menuIconBg: { width: 44, height: 44, borderRadius: BorderRadius.lg, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  menuLabel: { ...Typography.bodyLg, fontWeight: '600', color: Colors.textPrimary },
  menuLabelDisabled: { color: Colors.textMuted },
  menuProximamente: { ...Typography.bodySm, color: Colors.textMuted, marginTop: Spacing.xs },
});
