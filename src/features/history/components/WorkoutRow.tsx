import { Pressable, StyleSheet } from 'react-native';

import type { WorkoutSummary } from '@/db/repositories/workouts';
import { totalsText } from '@/features/sets/format';
import type { WeightUnit } from '@/lib/units';
import { Card, Text } from '@/ui';
import { layout, opacities, spacing } from '@/ui/theme';

import { dayAndDurationText } from '../format';

/** Height of a row with the gap below it; the list computes its offsets from this. */
export const WORKOUT_ROW_HEIGHT = layout.workoutCardHeight + layout.gridGap;

type WorkoutRowProps = {
  workout: WorkoutSummary;
  unit: WeightUnit;
  onPress: (workoutId: string) => void;
};

/** One workout in the history list: name, date, duration, volume and sets. */
export function WorkoutRow({ workout, unit, onPress }: WorkoutRowProps) {
  return (
    <Pressable
      onPress={() => onPress(workout.id)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Card style={styles.card}>
        <Text variant="headline" numberOfLines={1}>
          {workout.name}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {dayAndDurationText(workout)}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {totalsText(workout, unit)}
        </Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: WORKOUT_ROW_HEIGHT,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  card: {
    height: layout.workoutCardHeight,
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingVertical: 0,
  },
});
