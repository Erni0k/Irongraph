import { Pressable, StyleSheet, View } from 'react-native';

import { compactSetText, fieldTitle } from '@/features/sets/format';
import { SetFieldInput } from '@/features/sets/SetFieldInput';
import { SET_LABEL_WIDTH, SetLabelButton } from '@/features/sets/SetLabelButton';
import { t } from '@/i18n';
import { setLabelText } from '@/i18n/labels';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import { VALUE_COLUMNS, type FieldContext, type SetField } from '@/lib/setFields';
import type { SetLabel } from '@/lib/setLabels';
import type { PreviousSet } from '@/lib/setLogging';
import { isDone, setMeasures, type LoggedSet, type SetValues } from '@/lib/workoutContent';
import { Text } from '@/ui';
import { colors, layout, opacities, radii, spacing } from '@/ui/theme';

import type { useInputChain } from '../useInputChain';
import { SET_CHECK_WIDTH, SetCheckButton } from './SetCheckButton';

/** The columns of an exercise's sets: one input per field, read and shown in `context`. */
export type SetColumns = {
  type: ExerciseType;
  fields: readonly SetField[];
  context: FieldContext;
};

/** The chain key of one input. */
export const inputKey = (setId: string, field: SetField) => `${setId}:${field}`;

/** Titles above the set rows, lined up with their columns. */
export function WorkoutSetHeader({ columns }: { columns: SetColumns }) {
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants">
      <Text variant="label" tone="tertiary" style={[styles.label, styles.title]}>
        {t('set.column')}
      </Text>
      <Text variant="label" tone="tertiary" style={[styles.previous, styles.title]}>
        {t('workout.columnPrevious')}
      </Text>
      {columns.fields.map((field) => (
        <Text key={field} variant="label" tone="tertiary" style={[styles.input, styles.title]}>
          {fieldTitle(field, columns.context)}
        </Text>
      ))}
      <View style={styles.check} />
    </View>
  );
}

type WorkoutSetRowProps = {
  set: LoggedSet;
  label: SetLabel;
  previous: PreviousSet | null;
  /** The set to do now. */
  active: boolean;
  columns: SetColumns;
  inputs: Pick<ReturnType<typeof useInputChain>, 'register' | 'nextAfter'>;
  onChange: (patch: Partial<SetValues>) => void;
  onToggleDone: () => void;
  onRemove: () => void;
};

/**
 * A set of the live workout (SPEC §6): label, previous result (a tap copies it), one input per
 * value with the previous one as its placeholder, and the tick.
 */
export function WorkoutSetRow({
  set,
  label,
  previous,
  active,
  columns,
  inputs,
  onChange,
  onToggleDone,
  onRemove,
}: WorkoutSetRowProps) {
  const { type, fields, context } = columns;
  const labelText = setLabelText(label);
  const done = isDone(set);
  const previousText = previous === null ? '' : compactSetText(previous, type, context);
  return (
    <View style={[styles.row, done && styles.done]}>
      <SetLabelButton
        label={label}
        setType={set.setType}
        active={active}
        onChangeType={(setType) => onChange({ setType })}
        onRemove={onRemove}
      />
      <Pressable
        onPress={() => previous !== null && onChange(setMeasures(previous))}
        disabled={previousText === ''}
        accessibilityRole="button"
        accessibilityLabel={
          previousText !== ''
            ? t('workout.copyPrevious', { value: previousText })
            : t('workout.noPrevious')
        }
        style={({ pressed }) => [styles.previous, styles.copy, pressed && styles.pressed]}
      >
        <Text variant="caption" tone="tertiary" numberOfLines={2} style={styles.title}>
          {previousText || t('set.emptyValue')}
        </Text>
      </Pressable>
      {fields.map((field) => {
        const column = VALUE_COLUMNS[field];
        const key = inputKey(set.id, field);
        return (
          <SetFieldInput
            key={field}
            ref={inputs.register(key)}
            field={field}
            value={set[column]}
            // Effort is rated anew every time, so the last one is no suggestion.
            placeholder={column === 'rpe' ? null : previous?.[column]}
            context={context}
            accessibilityLabel={`${labelText} ${fieldTitle(field, context)}`}
            onChange={(value) => onChange({ [column]: value })}
            onNext={inputs.nextAfter(key)}
          />
        );
      })}
      <SetCheckButton
        done={done}
        active={active}
        accessibilityLabel={t('workout.completeSet', { label: labelText })}
        onPress={onToggleDone}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  done: {
    borderRadius: radii.sm,
    backgroundColor: colors.surfacePressed,
  },
  label: {
    width: SET_LABEL_WIDTH,
  },
  previous: {
    flex: 1.2,
  },
  copy: {
    minHeight: layout.touchTarget,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
  },
  title: {
    textAlign: 'center',
  },
  check: {
    width: SET_CHECK_WIDTH,
  },
  pressed: {
    opacity: opacities.pressed,
  },
});
