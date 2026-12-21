import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame } from './ScreenFrame';
import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';
import { layout, spacing } from './theme';

type ScreenProps = ScreenHeaderProps & {
  children?: ReactNode;
};

/** Full-screen scrolling page with a large-title header and safe-area padding. */
export function Screen({ children, ...header }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScreenFrame>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader {...header} />
        {children}
      </ScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.lg,
  },
});
