import type { ErrorBoundaryProps } from 'expo-router';

import { t } from '@/i18n';

import { ErrorScreen } from './ErrorScreen';

/** Takes the place of the whole app when a screen fails to render, which would close it. */
export function AppErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <ErrorScreen
      title={t('error.title')}
      message={t('error.message')}
      error={error}
      onRetry={() => void retry()}
    />
  );
}
