import { useDashboardVM } from '@/viewmodels/useDashboardVM';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';

export default function DashboardScreen() {
  const { items, kpiDiario, loading, error, fetchDashboard, fetchKpiDiario } = useDashboardVM();
  const router = useRouter();
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;
    fetchDashboard();
    fetchKpiDiario();
  }, [isFocused]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={{ flex: 1 }}>

      {/* KPIs snapshot */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.kpi}
        renderItem={({ item }) => (
          <View>
            <Text>{item.kpi}</Text>
            <Text>{item.valor}</Text>
          </View>
        )}
      />

      {/* KPI diario */}
      <FlatList
        data={kpiDiario}
        keyExtractor={(_, i) => `kpi-diario-${i}`}
        renderItem={({ item }) => (
          <View>
            <Text>{item.dia}</Text>
            <Text>Ventas: {item.num_ventas}</Text>
            <Text>Ingresos: {item.ingresos}</Text>
            <Text>Ganancia: {item.ganancia_bruta}</Text>
          </View>
        )}
      />

      {/* Accesos rápidos */}
      <TouchableOpacity onPress={() => router.push('/(tabs)/inventario/reposicion' as any)}>
        <Text>Ver productos a reponer</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/(tabs)/inventario' as any)}>
        <Text>Ver alertas de precio</Text>
      </TouchableOpacity>

    </View>
  );
}