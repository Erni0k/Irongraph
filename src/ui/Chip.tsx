import { ChevronDown } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from './Text';
import { colors, layout, radii, spacing } from './theme';

const CHEVRON_SIZE = 16;

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Shows a chevron: the chip opens a list instead of toggling. */
  opensMenu?: boolean;
};

/** Small pill for filters. Selected chips are solid, the rest are outlined. */
export function Chip({ label, selected, onPress, opensMenu = false }: ChipProps) {
  const content = selected ? colors.background : colors.textPrimary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={layout.chipHitSlop}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.selected : styles.idle,
        pressed && (selected ? styles.selectedPressed : styles.idlePressed),
      ]}
    >
      <Text variant="caption" numberOfLines={1} style={{ color: content }}>
        {label}
      </Text>
      {opensMenu ? (
        <ChevronDown color={content} size={CHEVRON_SIZE} strokeWidth={layout.iconStrokeWidth} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: layout.chipHeight,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: layout.hairline,
  },
  idle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  idlePressed: {
    backgroundColor: colors.surfacePressed,
  },
  selected: {
    backgroundColor: colors.solid,
    borderColor: colors.solid,
  },
  selectedPressed: {
    backgroundColor: colors.solidPressed,
  },
});
