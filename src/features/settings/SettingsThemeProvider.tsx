import type { ReactNode } from 'react';

import { ThemeProvider } from '@/ui/theme';

import { useSetting } from './useSettings';

/** Theme provider that follows the accent color chosen in settings. */
export function SettingsThemeProvider({ children }: { children: ReactNode }) {
  const [accent] = useSetting('accent');
  return <ThemeProvider accent={accent}>{children}</ThemeProvider>;
}
