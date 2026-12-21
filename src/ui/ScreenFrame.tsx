import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from './theme';

type ScreenFrameProps = {
  children: ReactNode;
};

/**
 * Full-screen frame below the status bar, without scrolling. `Screen` builds on it; screens
 * whose body is a virtualized list use it directly, so the list does the scrolling.
 */
export function ScreenFrame({ children }: ScreenFrameProps) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.root, { paddingTop: insets.top }]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
