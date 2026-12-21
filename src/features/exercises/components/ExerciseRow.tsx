import { Check, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import { equipmentLabel, muscleList } from '@/i18n/labels';
import { Text } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

const CHEVRON_SIZE = 18;
const CHECK_CIRCLE_SIZE = 24;
const CHECK_ICON_SIZE = 16;

type ExerciseRowProps = {
  exercise: Exercise;
  onPress: (exercise: Exercise) => void;
  /** Set in pickers: shows a check circle instead of the chevron. */
  selected?: boolean;
};

/** "Chest, Triceps · Barbell", with a tag for custom exercises. */
function describe(exercise: Exercise): string {
  const parts = [muscleList(exercise.primaryMuscles, t('exercises.noMuscles'))];
  if (exercise.equipment !== null) {
    parts.push(equipmentLabel(exercise.equipment));
  }
  if (exercise.source === 'custom') {
    parts.push(t('exercises.customBadge'));
  }
  return parts.join(` ${t('common.separator')} `);
}

/** One exercise in a list. Always `layout.listRowHeight` tall, so lists can skip measuring. */
export function ExerciseRow({ exercise, onPress, selected }: ExerciseRowProps) {
  const selectable = selected !== undefined;
  return (
    <Pressable
      onPress={() => onPress(exercise)}
      accessibilityRole={selectable ? 'checkbox' : 'button'}
      accessibilityState={selectable ? { checked: selected } : undefined}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.text, exercise.archived && styles.archived]}>
        <Text variant="body" numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {describe(exercise)}
        </Text>
      </View>
      {selectable ? (
        <View style={[styles.check, selected && styles.checkSelected]}>
          {selected ? (
            <Check
              color={colors.background}
              size={CHECK_ICON_SIZE}
              strokeWidth={layout.iconStrokeWidth * 2}
            />
          ) : null}
        </View>
      ) : (
        <ChevronRight
          color={colors.textTertiary}
          size={CHEVRON_SIZE}
          strokeWidth={layout.iconStrokeWidth}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: layout.listRowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  archived: {
    opacity: opacities.muted,
  },
  check: {
    width: CHECK_CIRCLE_SIZE,
    height: CHECK_CIRCLE_SIZE,
    borderRadius: CHECK_CIRCLE_SIZE / 2,
    borderWidth: layout.iconStrokeWidth,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSelected: {
    backgroundColor: colors.solid,
    borderColor: colors.solid,
  },
});
