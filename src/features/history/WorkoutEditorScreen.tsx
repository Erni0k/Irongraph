import { useLocalSearchParams, useRouter } from 'expo-router';
import { ListX } from 'lucide-react-native';
import { useState } from 'react';

import { data } from '@/db/client';
import { finishedWorkout } from '@/db/repositories/contentMapping';
import { saveWorkoutEdits, type FinishedWorkoutDetail } from '@/db/repositories/workouts';
import { useExerciseMap } from '@/features/exercises/useExercises';
import { ExerciseListEditor } from '@/features/sets/ExerciseListEditor';
import { useSettings } from '@/features/settings/useSettings';
import { WorkoutNotFound } from '@/features/workout/components/WorkoutNotFound';
import { useFinishedWorkout } from '@/features/workout/useWorkoutReads';
import { t, tCount } from '@/i18n';
import { nameErrorText } from '@/i18n/labels';
import {
  addExercises,
  type FinishedWorkout,
  type LoggedExercise,
  type WorkoutContent,
} from '@/lib/workoutContent';
import {
  draftTimes,
  sameWorkoutDraft,
  toWorkoutDraft,
  validateWorkoutDraft,
  type WorkoutDraft,
  type WorkoutDraftError,
} from '@/lib/workoutDraft';
import {
  BackButton,
  Button,
  Field,
  FieldError,
  Screen,
  showDialog,
  TextField,
  useDiscardGuard,
} from '@/ui';

import { WorkoutExerciseEditorCard } from './components/editor/WorkoutExerciseEditorCard';
import { WorkoutTimesFields } from './components/editor/WorkoutTimesFields';

export function EditWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useFinishedWorkout(id);
  if (workout === null) {
    return <WorkoutNotFound />;
  }
  return <WorkoutEditor workout={workout} />;
}

function errorText(error: WorkoutDraftError): string {
  switch (error) {
    case 'nameRequired':
    case 'nameTooLong':
      return nameErrorText(error, 'workout');
    default:
      return t(`workoutEditor.${error}`);
  }
}

/**
 * Name, times, note and sets of a finished workout, edited in memory and written in one go on
 * Save. Leaving with unsaved changes asks first.
 */
function WorkoutEditor({ workout }: { workout: FinishedWorkoutDetail }) {
  const router = useRouter();
  // What the draft was made from; saving finds the changes by comparing with it.
  const [stored] = useState(() => finishedWorkout(workout));
  const [start] = useState(() => toWorkoutDraft(stored));
  const [draft, setDraft] = useState(start);
  const [error, setError] = useState<WorkoutDraftError | null>(null);
  const settings = useSettings();
  const exercises = useExerciseMap();

  const releaseGuard = useDiscardGuard(
    !sameWorkoutDraft(draft, start),
    t('workoutEditor.discardMessage'),
  );

  const update = (patch: Partial<WorkoutDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setError(null);
  };
  const editExercises = (edit: (content: WorkoutContent) => LoggedExercise[]) => {
    setDraft((current) => ({ ...current, exercises: edit(current.exercises) }));
    setError(null);
  };

  const save = (value: FinishedWorkout) => {
    saveWorkoutEdits(data, workout.id, stored.exercises, value);
    releaseGuard();
    router.back();
  };

  const submit = () => {
    const result = validateWorkoutDraft(draft, {
      stored,
      // Never missing: workouts reference exercises with ON DELETE RESTRICT.
      typeOf: (exerciseId) => exercises.get(exerciseId)!.type,
      now: data.now(),
    });
    if (!result.ok) {
      setError(result.error);
    } else if (result.incompleteSets === 0) {
      save(result.value);
    } else {
      showDialog({
        icon: ListX,
        title: tCount('workoutEditor.incompleteTitle', result.incompleteSets),
        message: t('workoutEditor.incompleteMessage'),
        actions: [{ label: t('common.save'), onPress: () => save(result.value) }],
      });
    }
  };

  return (
    <Screen title={t('workoutEditor.title')} leading={<BackButton />}>
      <Field label={t('workoutEditor.name')}>
        <TextField
          value={draft.name}
          onChangeText={(name) => update({ name })}
          placeholder={t('workoutEditor.namePlaceholder')}
          accessibilityLabel={t('workoutEditor.name')}
          autoCapitalize="words"
          returnKeyType="done"
        />
      </Field>
      <WorkoutTimesFields value={draft} times={draftTimes(draft, stored)} onChange={update} />
      <Field label={t('workout.note')}>
        <TextField
          value={draft.note}
          onChangeText={(note) => update({ note })}
          placeholder={t('workout.notePlaceholder')}
          accessibilityLabel={t('workout.note')}
          multiline
        />
      </Field>
      <ExerciseListEditor
        entries={draft.exercises}
        keyOf={(entry) => entry.id}
        exercises={exercises}
        emptyText={t('workoutEditor.noExercises')}
        onEdit={editExercises}
        onAdd={(exerciseIds) =>
          editExercises((content) => addExercises(content, exerciseIds, data.newId))
        }
        renderCard={(entry, { exercise, supersetActions, onRemove }) => (
          <WorkoutExerciseEditorCard
            key={entry.id}
            entry={entry}
            exercise={exercise}
            settings={settings}
            onEdit={editExercises}
            supersetActions={supersetActions}
            onRemove={onRemove}
          />
        )}
      />
      {/* Next to Save rather than at the field, which may be far out of view by then. */}
      {error !== null ? <FieldError message={errorText(error)} /> : null}
      <Button label={t('common.save')} variant="solid" onPress={submit} />
    </Screen>
  );
}
