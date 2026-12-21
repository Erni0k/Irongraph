import { Redirect, useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { data } from '@/db/client';
import { createCustomExercise, updateExercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import {
  MAX_EXERCISE_NAME_LENGTH,
  sameExerciseDraft,
  toExerciseDraft,
  validateExerciseDraft,
  withPrimaryMuscles,
  type ExerciseDraft,
  type ExerciseDraftError,
  type ValidExerciseDraft,
} from '@/lib/exerciseDraft';
import {
  BackButton,
  Button,
  Card,
  Divider,
  MultiSelectField,
  Screen,
  SingleSelectField,
  Text,
  TextField,
} from '@/ui';
import { spacing } from '@/ui/theme';

import { ExerciseNotFound } from './components/ExerciseNotFound';
import { confirmTypeChange } from './confirmTypeChange';
import { exerciseTypeOptions, muscleOptions, optionalEquipmentOptions } from './options';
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

type ExerciseFormProps = {
  title: string;
  initial: ExerciseDraft;
  /** Writes the exercise and resolves to its id, or to null when the user backed out. */
  save: (value: ValidExerciseDraft) => Promise<string | null>;
  onSaved: (exerciseId: string) => void;
};

const errorText = (error: ExerciseDraftError) =>
  error === 'nameRequired'
    ? t('exerciseForm.nameRequired')
    : t('exerciseForm.nameTooLong', { max: MAX_EXERCISE_NAME_LENGTH });

function ExerciseForm({ title, initial, save, onSaved }: ExerciseFormProps) {
  // The starting point for "unsaved changes"; later updates of `initial` must not move it.
  const [start] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<ExerciseDraftError | null>(null);

  // Set once the form is saved or discarded, so leaving is no longer blocked.
  const [leaving, setLeaving] = useState(false);
  const allowLeaving = usePreventRemove(
    !leaving && !sameExerciseDraft(draft, start),
    ({ repeat }) => {
      Alert.alert(t('exerciseForm.discardTitle'), t('exerciseForm.discardMessage'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('exerciseForm.discard'),
          style: 'destructive',
          onPress: () => {
            setLeaving(true);
            repeat();
          },
        },
      ]);
    },
  );

  const update = (patch: Partial<ExerciseDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const submit = async () => {
    const result = validateExerciseDraft(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const exerciseId = await save(result.value);
    if (exerciseId !== null) {
      setLeaving(true);
      allowLeaving();
      onSaved(exerciseId);
    }
  };

  const none = t('exercise.none');
  // The sheet offers only muscles that are not primary already.
  const secondaryOptions = muscleOptions.filter(
    (option) => !draft.primaryMuscles.includes(option.value),
  );

  return (
    <Screen title={title} leading={<BackButton />}>
      <View style={styles.field}>
        <Text variant="callout" tone="secondary">
          {t('exerciseForm.name')}
        </Text>
        <TextField
          value={draft.name}
          onChangeText={(name) => {
            update({ name });
            setError(null);
          }}
          placeholder={t('exerciseForm.namePlaceholder')}
          accessibilityLabel={t('exerciseForm.name')}
          autoFocus={start.name === ''}
          autoCapitalize="words"
          returnKeyType="done"
        />
        {error !== null ? (
          <Text variant="caption" tone="accent" accessibilityLiveRegion="polite">
            {errorText(error)}
          </Text>
        ) : null}
      </View>

      <Card>
        <SingleSelectField
          label={t('exercise.type')}
          options={exerciseTypeOptions}
          selected={draft.type}
          onSelect={(type) => update({ type })}
        />
        <Divider />
        <MultiSelectField
          trigger="row"
          label={t('exercise.primaryMuscles')}
          options={muscleOptions}
          selected={draft.primaryMuscles}
          onChange={(muscles) => setDraft((current) => withPrimaryMuscles(current, muscles))}
          emptyLabel={none}
        />
        <Divider />
        <MultiSelectField
          trigger="row"
          label={t('exercise.secondaryMuscles')}
          options={secondaryOptions}
          selected={draft.secondaryMuscles}
          onChange={(secondaryMuscles) => update({ secondaryMuscles })}
          emptyLabel={none}
        />
        <Divider />
        <SingleSelectField
          label={t('exercise.equipment')}
          options={optionalEquipmentOptions}
          selected={draft.equipment}
          onSelect={(equipment) => update({ equipment })}
        />
      </Card>

      <Button label={t('common.save')} variant="solid" onPress={submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
});
