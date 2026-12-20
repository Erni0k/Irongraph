import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';
import { layout, spacing } from './theme';

type ScreenProps = ScreenHeaderProps & {
  children?: ReactNode;
};

/** Full-screen scrolling page with a large-title header and safe-area padding. */
export function Screen({ children, ...header }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader {...header} />
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.lg,
  },
});
