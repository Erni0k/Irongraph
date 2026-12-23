import { useRouter } from 'expo-router';
import { ArrowUpDown, Ellipsis, Pin, Repeat2, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { data } from '@/db/client';
import { updateExercise, type Exercise } from '@/db/repositories/exercises';
import { PinnedNoteField } from '@/features/exercises/components/PinnedNoteField';
import { SingleExercisePicker } from '@/features/exercises/ExercisePicker';
import type { RecordNotice } from '@/features/records/components/RecordBanner';
import { SupersetBadge } from '@/features/sets/SupersetBadge';
import { t } from '@/i18n';
import type { Settings } from '@/lib/settings';
import {
  isDone,
  removeExercise,
  replaceExercise,
  updateEntry,
  type LoggedExercise,
} from '@/lib/workoutContent';
import { ActionSheet, Card, IconButton, Text, useFocusAfterSheet, type SheetAction } from '@/ui';
import { opacities, spacing } from '@/ui/theme';

import { confirmLosingSets } from '../confirmations';
import { workoutActions } from '../workoutStore';
import { WorkoutSetTable } from './WorkoutSetTable';

type WorkoutExerciseCardProps = {
  entry: LoggedExercise;
  exercise: Exercise;
  settings: Pick<Settings, 'weightUnit' | 'rpeColumn'>;
  /** The set to do now, if it is one of this exercise's. */
  activeSetId: string | null;
  /** Menu entries that depend on the other exercises: joining or leaving a superset. */
  supersetActions: readonly SheetAction[];
  onReorder: () => void;
  /** See `WorkoutSetTable`. */
  onRecords: (notice: RecordNotice | null) => void;
};

/** One exercise of the live workout: its menu, pinned note and sets to log. */
export function WorkoutExerciseCard({
  entry,
  exercise,
  settings,
  activeSetId,
  supersetActions,
  onReorder,
  onRecords,
}: WorkoutExerciseCardProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const noteInput = useFocusAfterSheet(addingNote);
  const noteShown = exercise.note !== null || addingNote;
  const doneSets = entry.sets.filter(isDone).length;

  const replaceWith = (next: Exercise) => {
    const sameType = next.type === exercise.type;
    confirmLosingSets(sameType ? 0 : doneSets, () =>
      workoutActions.edit((content) =>
        updateEntry(content, entry.id, (current) => replaceExercise(current, next.id, sameType)),
      ),
    );
  };

  const actions: SheetAction[] = [
    ...supersetActions,
    {
      key: 'replace',
      label: t('workout.replace'),
      icon: Repeat2,
      onPress: () => setReplacing(true),
    },
    { key: 'reorder', label: t('workout.reorder'), icon: ArrowUpDown, onPress: onReorder },
    ...(noteShown
      ? []
      : [
          {
            key: 'note',
            label: t('workout.addNote'),
            icon: Pin,
            onPress: () => setAddingNote(true),
          },
        ]),
    {
      key: 'remove',
      label: t('exerciseList.remove'),
      icon: Trash2,
      onPress: () =>
        confirmLosingSets(doneSets, () =>
          workoutActions.edit((content) => removeExercise(content, entry.id)),
        ),
    },
  ];

  return (
    <Card style={styles.card}>
      <SupersetBadge group={entry.supersetGroup} />
      <View style={styles.header}>
        <Pressable
          onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
          accessibilityRole="link"
          style={({ pressed }) => [styles.name, pressed && styles.pressed]}
        >
          <Text variant="headline">{exercise.name}</Text>
        </Pressable>
        <IconButton
          icon={Ellipsis}
          accessibilityLabel={t('exerciseList.actions', { name: exercise.name })}
          onPress={() => setMenuOpen(true)}
        />
      </View>
      {noteShown ? (
        <PinnedNoteField
          // The note can also change on the exercise's own screen, one tap away.
          key={`${exercise.id}:${exercise.note}`}
          ref={noteInput}
          note={exercise.note}
          onSave={(note) => {
            updateExercise(data, exercise.id, { note });
            setAddingNote(false);
          }}
        />
      ) : null}
      <WorkoutSetTable
        entry={entry}
        exercise={exercise}
        settings={settings}
        activeSetId={activeSetId}
        onRecords={onRecords}
      />
      <ActionSheet
        visible={menuOpen}
        title={exercise.name}
        actions={actions}
        onClose={() => setMenuOpen(false)}
      />
      <SingleExercisePicker
        visible={replacing}
        title={t('picker.replaceTitle')}
        onClose={() => setReplacing(false)}
        onPick={(next) => {
          setReplacing(false);
          if (next.id !== exercise.id) {
            replaceWith(next);
          }
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.xs,
  },
  name: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
});
