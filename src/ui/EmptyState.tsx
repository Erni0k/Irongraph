import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { colors, layout, spacing } from './theme';

const ICON_SIZE = 40;

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  message: string;
  /** E.g. a button that clears filters or creates the first item. */
  action?: ReactNode;
};

/** Centered placeholder that fills the remaining space of a `Screen`. */
export function EmptyState({ icon: Icon, title, message, action }: EmptyStateProps) {
  return (
    <View style={styles.root}>
      <Icon color={colors.textTertiary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
      <Text variant="headline" style={styles.centered}>
        {title}
      </Text>
      <Text variant="caption" tone="secondary" style={styles.centered}>
        {message}
      </Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  centered: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.md,
  },
});
