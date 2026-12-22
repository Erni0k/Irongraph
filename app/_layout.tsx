import { ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SettingsThemeProvider } from '@/features/settings/SettingsThemeProvider';
import { DatabaseGate } from '@/features/startup/DatabaseGate';
import { navigationTheme } from '@/ui/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <DatabaseGate>
        <SettingsThemeProvider>
          <NavigationThemeProvider value={navigationTheme}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="workout/index" options={{ animation: 'slide_from_bottom' }} />
            </Stack>
          </NavigationThemeProvider>
        </SettingsThemeProvider>
      </DatabaseGate>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
