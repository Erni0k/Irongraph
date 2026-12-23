import { ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SettingsThemeProvider } from '@/features/settings/SettingsThemeProvider';
import { DatabaseGate } from '@/features/startup/DatabaseGate';
import { WorkoutSystemEffects } from '@/features/workout/WorkoutSystemEffects';
import { DialogHost } from '@/ui';
import { navigationTheme } from '@/ui/theme';

export { AppErrorBoundary as ErrorBoundary } from '@/features/startup/AppErrorBoundary';

// A link that starts the app, like the one in the workout notification, opens above the tabs.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <DatabaseGate>
        <WorkoutSystemEffects />
        <SettingsThemeProvider>
          <NavigationThemeProvider value={navigationTheme}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="workout/index" options={{ animation: 'slide_from_bottom' }} />
            </Stack>
          </NavigationThemeProvider>
          <DialogHost />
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
