import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { data } from '@/db/client';
import { createPlan, savePlanEdits } from '@/db/repositories/plans';
import { useExerciseMap } from '@/features/exercises/useExercises';
import { ExerciseListEditor } from '@/features/sets/ExerciseListEditor';
import { useSettings } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { nameErrorText } from '@/i18n/labels';
import type { NameError } from '@/lib/names';
import {
  addExercises,
  createKeySource,
  EMPTY_PLAN_DRAFT,
  samePlanDraft,
  toPlanDraft,
  updateExerciseAt,
  updateExercises,
  validatePlanDraft,
  type KeySource,
  type PlanDraft,
  type ValidPlan,
} from '@/lib/planDraft';
import {
  BackButton,
  Button,
  Field,
  NotFoundScreen,
  Screen,
  TextField,
  useDiscardGuard,
} from '@/ui';

import { PlanExerciseEditorCard } from './components/editor/PlanExerciseEditorCard';
import { usePlanDetail } from './usePlans';

export function CreatePlanScreen() {
  const { folderId } = useLocalSearchParams<{ folderId?: string }>();
  const router = useRouter();
  return (
    <PlanEditor
      title={t('planEditor.createTitle')}
      initial={() => EMPTY_PLAN_DRAFT}
      save={(plan) => createPlan(data, { ...plan, folderId: folderId ?? null }).id}
      onSaved={(id) => router.replace({ pathname: '/plan/[id]', params: { id } })}
    />
  );
}

export function EditPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const plan = usePlanDetail(id);
  if (plan === null) {
    return <NotFoundScreen title={t('plan.notFoundTitle')} message={t('common.notFoundMessage')} />;
  }
  return (
    <PlanEditor
      title={t('planEditor.editTitle')}
      initial={(newKey) => toPlanDraft(plan, newKey)}
      save={(value) => {
        savePlanEdits(data, plan.id, value);
        return plan.id;
      }}
      onSaved={() => router.back()}
    />
  );
}

type PlanEditorProps = {
  title: string;
  /** The draft to start from; read once, when the editor opens. */
  initial: (newKey: KeySource) => PlanDraft;
  /** Writes the plan and returns its id. */
  save: (plan: ValidPlan) => string;
  onSaved: (planId: string) => void;
};

/**
 * Name, note and exercises of a plan, edited in memory and written in one go on Save.
 * Leaving with unsaved changes asks first.
 */
function PlanEditor({ title, initial, save, onSaved }: PlanEditorProps) {
  const [newKey] = useState(createKeySource);
  // The starting point for "unsaved changes"; later updates of the stored plan must not move it.
  const [start] = useState(() => initial(newKey));
  const [draft, setDraft] = useState(start);
  const [error, setError] = useState<NameError | null>(null);
  const settings = useSettings();
  const exercises = useExerciseMap();

  const releaseGuard = useDiscardGuard(
    !samePlanDraft(draft, start),
    t('planEditor.discardMessage'),
  );

  const submit = () => {
    const result = validatePlanDraft(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const planId = save(result.value);
    releaseGuard();
    onSaved(planId);
  };

  return (
    <Screen title={title} leading={<BackButton />}>
      <Field
        label={t('planEditor.name')}
        error={error === null ? null : nameErrorText(error, 'plan')}
      >
        <TextField
          value={draft.name}
          onChangeText={(name) => {
            setDraft((current) => ({ ...current, name }));
            setError(null);
          }}
          placeholder={t('planEditor.namePlaceholder')}
          accessibilityLabel={t('planEditor.name')}
          autoFocus={start.name === ''}
          autoCapitalize="words"
          returnKeyType="done"
        />
      </Field>

      <Field label={t('planEditor.note')}>
        <TextField
          value={draft.note}
          onChangeText={(note) => setDraft((current) => ({ ...current, note }))}
          placeholder={t('planEditor.notePlaceholder')}
          accessibilityLabel={t('planEditor.note')}
          multiline
        />
      </Field>

      <ExerciseListEditor
        entries={draft.exercises}
        keyOf={(entry) => entry.key}
        exercises={exercises}
        emptyText={t('planEditor.noExercises')}
        onEdit={(update) => setDraft((current) => updateExercises(current, update))}
        onAdd={(exerciseIds) => setDraft((current) => addExercises(current, exerciseIds, newKey))}
        renderCard={(entry, { exercise, index, supersetActions, onRemove }) => (
          <PlanExerciseEditorCard
            key={entry.key}
            entry={entry}
            unit={settings.weightUnit}
            exercise={exercise}
            fallbackRest={exercise.restSeconds ?? settings.defaultRestSeconds}
            newKey={newKey}
            onChange={(update) => setDraft((current) => updateExerciseAt(current, index, update))}
            supersetActions={supersetActions}
            onRemove={onRemove}
          />
        )}
      />
      <Button label={t('common.save')} variant="solid" onPress={submit} />
    </Screen>
  );
}
