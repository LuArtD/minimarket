import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="dashboard"        options={{ title: 'Inicio' }} />
      <Tabs.Screen name="nueva-venta"      options={{ title: 'Vender' }} />
      <Tabs.Screen name="inventario"       options={{ title: 'Inventario' }} />
      <Tabs.Screen name="compras"          options={{ title: 'Compras' }} />
      <Tabs.Screen name="mas"              options={{ title: 'Más' }} />
    </Tabs>
  );
}