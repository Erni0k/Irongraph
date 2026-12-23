import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';

import { t } from '@/i18n';

import { ErrorScreen } from './ErrorScreen';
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
    return (
      <ErrorScreen
        title={t('startup.errorTitle')}
        message={t('startup.errorMessage')}
        error={setup.error}
      />
    );
  }
  return setup.status === 'ready' ? children : null;
}
