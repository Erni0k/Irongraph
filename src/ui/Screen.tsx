import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame } from './ScreenFrame';
import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';
import { layout, spacing } from './theme';

type ScreenProps = ScreenHeaderProps & {
  children?: ReactNode;
};

/**
 * Full-screen scrolling page with a large-title header and safe-area padding. It shrinks to the
 * space above the keyboard, so every input on it can be scrolled into view.
 */
export function Screen({ children, ...header }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScreenFrame>
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenHeader {...header} />
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.lg,
  },
});
