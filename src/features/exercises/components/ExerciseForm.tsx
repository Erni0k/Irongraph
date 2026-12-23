import { useState } from 'react';

import { t } from '@/i18n';
import { nameErrorText } from '@/i18n/labels';
import { EXERCISE_TYPES, type ExerciseType } from '@/lib/exerciseCatalog';
import {
  sameExerciseDraft,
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
  Field,
  MultiSelectField,
  Screen,
  SingleSelectField,
  TextField,
  useDiscardGuard,
} from '@/ui';

import { exerciseTypeOptions, muscleOptions, optionalEquipmentOptions } from '../options';

type ExerciseFormProps = {
  title: string;
  initial: ExerciseDraft;
  /** The types to choose from; all of them unless given. */
  types?: readonly ExerciseType[];
  /** Writes the exercise and resolves to its id, or to null when the user backed out. */
  save: (value: ValidExerciseDraft) => Promise<string | null>;
  onSaved: (exerciseId: string) => void;
};

/** The fields of a custom exercise, with a button that saves them. */
export function ExerciseForm({
  title,
  initial,
  types = EXERCISE_TYPES,
  save,
  onSaved,
}: ExerciseFormProps) {
  // The starting point for "unsaved changes"; later updates of `initial` must not move it.
  const [start] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<ExerciseDraftError | null>(null);

  const releaseGuard = useDiscardGuard(
    !sameExerciseDraft(draft, start),
    t('exerciseForm.discardMessage'),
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
      releaseGuard();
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
      <Field
        label={t('exerciseForm.name')}
        error={error === null ? null : nameErrorText(error, 'exercise')}
      >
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
      </Field>

      <Card>
        <SingleSelectField
          label={t('exercise.type')}
          options={exerciseTypeOptions.filter(({ value }) => types.includes(value))}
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
