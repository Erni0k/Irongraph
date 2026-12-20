import type { ReactNode } from 'react';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Tab scenes end above the tab bar, and the tab bar already pads for the system
 * navigation area, so the scenes see no bottom inset. The tab bar itself is
 * rendered outside this wrapper and keeps the real insets.
 */
export function TabSceneInsets({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>
      {children}
    </SafeAreaInsetsContext.Provider>
  );
}
