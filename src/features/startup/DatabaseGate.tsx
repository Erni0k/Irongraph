import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';

import { DEFAULT_ACCENT, ThemeProvider } from '@/ui/theme';

import { DatabaseErrorScreen } from './DatabaseErrorScreen';
import { useDatabaseSetup } from './useDatabaseSetup';

// Keep the native splash up until the database is ready (or failed).
void SplashScreen.preventAutoHideAsync();

/** Renders `children` once the database is migrated and seeded; until then the splash stays. */
export function DatabaseGate({ children }: { children: ReactNode }) {
  const setup = useDatabaseSetup();
  const settled = setup.status !== 'loading';

  useEffect(() => {
    if (settled) {
      void SplashScreen.hideAsync();
    }
  }, [settled]);

  if (setup.status === 'error') {
    // Settings live in the database, so the error screen uses the default accent.
    return (
      <ThemeProvider accent={DEFAULT_ACCENT}>
        <DatabaseErrorScreen error={setup.error} />
      </ThemeProvider>
    );
  }
  return setup.status === 'ready' ? children : null;
}
