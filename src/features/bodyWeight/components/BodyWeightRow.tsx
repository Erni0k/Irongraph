import { Pressable, StyleSheet } from 'react-native';

import type { BodyWeightEntry } from '@/db/repositories/bodyWeight';
import { momentText } from '@/i18n/dates';
import type { WeightUnit } from '@/lib/units';
import { Text } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

import { bodyWeightText } from '../format';

type BodyWeightRowProps = {
  entry: BodyWeightEntry;
  unit: WeightUnit;
  onPress: (entry: BodyWeightEntry) => void;
};

/** One entry of the list: when it was added and the weight. */
export function BodyWeightRow({ entry, unit, onPress }: BodyWeightRowProps) {
  return (
    <Pressable
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text variant="body" tone="secondary" style={styles.time}>
        {momentText(entry.measuredAt)}
      </Text>
      <Text variant="headline">{bodyWeightText(entry.weightKg, unit)}</Text>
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
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  time: {
    flex: 1,
  },
});
