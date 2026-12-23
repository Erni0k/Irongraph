import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from './Text';
import { colors, layout, opacities, spacing } from './theme';

type NoticeProps = {
  icon: LucideIcon;
  message: string;
  /** Does something about what the message says. */
  onPress: () => void;
};

/** A quiet line about something that does not work; a tap helps to fix it. */
export function Notice({ icon: Icon, message, onPress }: NoticeProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.notice, pressed && styles.pressed]}
    >
      <Icon
        color={colors.textTertiary}
        size={layout.iconSize}
        strokeWidth={layout.iconStrokeWidth}
      />
      <Text variant="caption" tone="tertiary" style={styles.message}>
        {message}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: layout.controlHeight,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  message: {
    flex: 1,
  },
});
