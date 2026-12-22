import { Plus } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { ExercisePicker } from '@/features/exercises/ExercisePicker';
import { t } from '@/i18n';
import { moveExercise, removeExerciseAt } from '@/lib/exerciseOrder';
import { Button, Text, type SheetAction } from '@/ui';
import { spacing } from '@/ui/theme';

import { ExerciseReorderList } from './ExerciseReorderList';
import { supersetActions } from './supersetActions';

type Entry = { exerciseId: string; supersetGroup: number | null; sets: readonly unknown[] };

/** What the card of one exercise needs besides the entry itself. */
export type ExerciseCardContext = {
  exercise: Exercise;
  index: number;
  supersetActions: readonly SheetAction[];
  onRemove: () => void;
};

type ExerciseListEditorProps<E extends Entry> = {
  entries: readonly E[];
  keyOf: (entry: E) => string;
  /** Every exercise by id, archived ones included. */
  exercises: ReadonlyMap<string, Exercise>;
  emptyText: string;
  /** Gets the update to run on the current list: a new order, supersets or a removal. */
  onEdit: (update: (current: readonly E[]) => E[]) => void;
  onAdd: (exerciseIds: string[]) => void;
  renderCard: (entry: E, context: ExerciseCardContext) => ReactNode;
};

/** The exercises section of the plan and workout editors: cards, reordering and the picker. */
export function ExerciseListEditor<E extends Entry>({
  entries,
  keyOf,
  exercises,
  emptyText,
  onEdit,
  onAdd,
  renderCard,
}: ExerciseListEditorProps<E>) {
  const [picking, setPicking] = useState(false);
  const [reordering, setReordering] = useState(false);
  return (
    <>
      <View style={styles.header}>
        <Text variant="headline" accessibilityRole="header" style={styles.title}>
          {t('exerciseList.title')}
        </Text>
        {entries.length > 1 ? (
          <Button
            label={reordering ? t('common.done') : t('exerciseList.reorder')}
            variant="plain"
            onPress={() => setReordering((current) => !current)}
          />
        ) : null}
      </View>

      {entries.length === 0 ? (
        <Text variant="caption" tone="secondary">
          {emptyText}
        </Text>
      ) : reordering ? (
        <ExerciseReorderList
          entries={entries}
          keyOf={keyOf}
          exercises={exercises}
          onMove={(from, to) => onEdit((current) => moveExercise(current, from, to))}
        />
      ) : (
        entries.map((entry, index) =>
          renderCard(entry, {
            // Never missing: plans and workouts reference exercises with ON DELETE RESTRICT.
            exercise: exercises.get(entry.exerciseId)!,
            index,
            supersetActions: supersetActions(entries, index, onEdit),
            onRemove: () => onEdit((current) => removeExerciseAt(current, index)),
          }),
        )
      )}

      {!reordering ? (
        <Button label={t('exerciseList.add')} icon={Plus} onPress={() => setPicking(true)} />
      ) : null}
      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onConfirm={(exerciseIds) => {
          setPicking(false);
          onAdd(exerciseIds);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
});
