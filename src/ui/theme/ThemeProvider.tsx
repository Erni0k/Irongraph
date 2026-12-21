import { createContext, useContext, type ReactNode } from 'react';

import type { AccentName } from '@/lib/settings';

import { accents } from './accents';
import { colors, type ColorRole } from './colors';
import { textTones, type TextTone } from './typography';

const AccentContext = createContext<string | null>(null);

type ThemeProviderProps = {
  accent: AccentName;
  children: ReactNode;
};

/**
 * Static tokens (colors, spacing, radii, typography) are plain imports for styles.
 * The provider carries only what the user can change at runtime: the accent color.
 */
export function ThemeProvider({ accent, children }: ThemeProviderProps) {
  return <AccentContext.Provider value={accents[accent]}>{children}</AccentContext.Provider>;
}

/** Resolves a color role. Only `accent` depends on the provider. */
export function useColor(role: ColorRole): string {
  const accent = useContext(AccentContext);
  if (accent === null) {
    throw new Error('useColor must be used inside ThemeProvider');
  }
  return role === 'accent' ? accent : colors[role];
}

export function useToneColor(tone: TextTone): string {
  return useColor(textTones[tone]);
}
