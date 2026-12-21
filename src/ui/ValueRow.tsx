import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { colors, layout, opacities, spacing } from './theme';

const CHEVRON_SIZE = 18;

type ValueRowProps = {
  label: string;
  value: string;
  /** Makes the row a button with a chevron. */
  onPress?: () => void;
};

/** "Label ... value" row inside a card; tappable rows open an editor. */
export function ValueRow({ label, value, onPress }: ValueRowProps) {
  const content = (
    <>
      <Text variant="body" tone="secondary" style={styles.label}>
        {label}
      </Text>
      <View style={styles.value}>
        <Text variant="body" style={styles.valueText}>
          {value}
        </Text>
        {onPress ? (
          <ChevronRight
            color={colors.textTertiary}
            size={CHEVRON_SIZE}
            strokeWidth={layout.iconStrokeWidth}
          />
        ) : null}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  label: {
    flexShrink: 0,
  },
  value: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  valueText: {
    flexShrink: 1,
    textAlign: 'right',
  },
});
