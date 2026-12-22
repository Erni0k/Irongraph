import { Tabs } from 'expo-router/js-tabs';
import { CalendarDays, ChartColumn, ClipboardList, LayoutGrid } from 'lucide-react-native';

import { TabBar } from '@/features/navigation/TabBar';
import { tabOptions } from '@/features/navigation/tabOptions';
import { TabSceneInsets } from '@/features/navigation/TabSceneInsets';
import { FloatingWorkoutBar } from '@/features/workout/FloatingWorkoutBar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      screenLayout={({ children }) => <TabSceneInsets>{children}</TabSceneInsets>}
      tabBar={(props) => <TabBar {...props} accessory={<FloatingWorkoutBar />} />}
    >
      <Tabs.Screen name="index" options={tabOptions('tabs.dashboard', LayoutGrid)} />
      <Tabs.Screen name="plans" options={tabOptions('tabs.plans', ClipboardList)} />
      <Tabs.Screen name="history" options={tabOptions('tabs.history', CalendarDays)} />
      <Tabs.Screen name="stats" options={tabOptions('tabs.stats', ChartColumn)} />
    </Tabs>
  );
}
