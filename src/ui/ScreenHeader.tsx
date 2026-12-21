import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { spacing } from './theme';

export type ScreenHeaderProps = {
  title: string;
  /** Rendered left of the title, e.g. a back button. */
  leading?: ReactNode;
  /** Round header buttons rendered at the right edge of the title row. */
  actions?: ReactNode;
  /** Lines the title may wrap to before it is truncated; long names need more than one. */
  titleLines?: number;
};

/**
 * Large-title row. `Screen` renders it above scrolling content; list screens
 * can pass it to a virtualized list as its header instead.
 */
export function ScreenHeader({ title, leading, actions, titleLines = 1 }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      {leading}
      <Text
        variant="largeTitle"
        accessibilityRole="header"
        numberOfLines={titleLines}
        style={styles.title}
      >
        {title}
      </Text>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  title: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
