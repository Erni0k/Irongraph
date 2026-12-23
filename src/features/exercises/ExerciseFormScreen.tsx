import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';

import { data } from '@/db/client';
import { createCustomExercise, updateExercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import { toExerciseDraft, type ExerciseDraft } from '@/lib/exerciseDraft';

import { ExerciseForm } from './components/ExerciseForm';
import { ExerciseNotFound } from './components/ExerciseNotFound';
import { confirmTypeChange } from './confirmTypeChange';
import { useExercise, useExerciseInUse } from './useExercises';

const NEW_EXERCISE: ExerciseDraft = {
  name: '',
  type: 'weight_reps',
  primaryMuscles: [],
  secondaryMuscles: [],
  equipment: null,
};

export function CreateExerciseScreen() {
  const router = useRouter();
  return (
    <ExerciseForm
      title={t('exerciseForm.createTitle')}
      initial={NEW_EXERCISE}
      save={async (value) => createCustomExercise(data, value).id}
      onSaved={(id) => router.replace({ pathname: '/exercise/[id]', params: { id } })}
    />
  );
}

export function EditExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const exercise = useExercise(id);
  const inUse = useExerciseInUse(id);

  if (exercise === null) {
    return <ExerciseNotFound />;
  }
  // Library exercises keep their name, muscles and equipment; their details screen edits the rest.
  if (exercise.source !== 'custom') {
    return <Redirect href={{ pathname: '/exercise/[id]', params: { id } }} />;
  }

  return (
    <ExerciseForm
      title={t('exerciseForm.editTitle')}
      initial={toExerciseDraft(exercise)}
      save={async (value) => {
        if (!(await confirmTypeChange(inUse && value.type !== exercise.type))) {
          return null;
        }
        updateExercise(data, exercise.id, value);
        return exercise.id;
      }}
      onSaved={() => router.back()}
    />
  );
}
