import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography } from '@/theme';

function TabIcon({ focused, name }: { focused: boolean; name: string }) {
  return (
    <View style={styles.tabIcon}>
      <MaterialIcons name={name as any} size={24} color={focused ? Colors.primary : Colors.outline} />
    </View>
  );
}

const headerStyle = {
  headerTitleStyle: {
    ...Typography.headlineSm,
    color: Colors.primary,
    fontWeight: '700' as const,
  },
  headerStyle: {
    backgroundColor: Colors.white,
  },
};

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.outline,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 1,
          borderTopColor: Colors.outlineVariant,
          paddingBottom: insets.bottom,
          height: 60 + insets.bottom,
        },
        ...headerStyle,
        popToTopOnBlur: true,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard', tabBarIcon: ({ focused }) => <TabIcon focused={focused} name="home" /> }} />
      <Tabs.Screen name="nueva-venta" options={{ title: 'Vender', tabBarIcon: ({ focused }) => <TabIcon focused={focused} name="point-of-sale" /> }} />
      <Tabs.Screen name="inventario" options={{ title: 'Inventario', tabBarIcon: ({ focused }) => <TabIcon focused={focused} name="inventory" /> }} />
      <Tabs.Screen name="compras" options={{ title: 'Compras', tabBarIcon: ({ focused }) => <TabIcon focused={focused} name="shopping-cart" /> }} />
      <Tabs.Screen name="mas" options={{ title: 'Más', tabBarIcon: ({ focused }) => <TabIcon focused={focused} name="menu" /> }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', justifyContent: 'center' },
});
