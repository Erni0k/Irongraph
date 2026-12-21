import { useLocalSearchParams, useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { data } from '@/db/client';
import { createPlan, savePlanEdits } from '@/db/repositories/plans';
import { ExercisePicker } from '@/features/exercises/ExercisePicker';
import { useAllExercises } from '@/features/exercises/useExercises';
import { useSettings } from '@/features/settings/useSettings';
import { t, tCount } from '@/i18n';
import { nameErrorText } from '@/i18n/labels';
import type { NameError } from '@/lib/names';
import {
  addExercises,
  createKeySource,
  EMPTY_PLAN_DRAFT,
  linkedWithNext,
  linkWithNext,
  moveExercise,
  removeExercise,
  samePlanDraft,
  toPlanDraft,
  unlinkFromSuperset,
  updateExerciseAt,
  validatePlanDraft,
  type KeySource,
  type PlanDraft,
  type ValidPlan,
} from '@/lib/planDraft';
import {
  BackButton,
  Button,
  DraggableList,
  NotFoundScreen,
  Screen,
  Text,
  TextField,
  useDiscardGuard,
} from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { ExerciseEditorCard } from './components/editor/ExerciseEditorCard';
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
  const [picking, setPicking] = useState(false);
  const [reordering, setReordering] = useState(false);
  const settings = useSettings();
  const exercises = new Map(useAllExercises().map((exercise) => [exercise.id, exercise]));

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

  const exerciseName = (exerciseId: string) => exercises.get(exerciseId)?.name ?? '';

  return (
    <Screen title={title} leading={<BackButton />}>
      <View style={styles.field}>
        <Text variant="callout" tone="secondary">
          {t('planEditor.name')}
        </Text>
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
        {error !== null ? (
          <Text variant="caption" tone="accent" accessibilityLiveRegion="polite">
            {nameErrorText(error, 'plan')}
          </Text>
        ) : null}
      </View>

      <View style={styles.field}>
        <Text variant="callout" tone="secondary">
          {t('planEditor.note')}
        </Text>
        <TextField
          value={draft.note}
          onChangeText={(note) => setDraft((current) => ({ ...current, note }))}
          placeholder={t('planEditor.notePlaceholder')}
          accessibilityLabel={t('planEditor.note')}
          multiline
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text variant="headline" accessibilityRole="header" style={styles.sectionTitle}>
          {t('planEditor.exercises')}
        </Text>
        {draft.exercises.length > 1 ? (
          <Button
            label={reordering ? t('planEditor.reorderDone') : t('planEditor.reorder')}
            variant="plain"
            onPress={() => setReordering((current) => !current)}
          />
        ) : null}
      </View>

      {draft.exercises.length === 0 ? (
        <Text variant="caption" tone="secondary">
          {t('planEditor.noExercises')}
        </Text>
      ) : reordering ? (
        <DraggableList
          items={draft.exercises}
          keyOf={(entry) => entry.key}
          rowHeight={layout.listRowHeight}
          handleLabel={(entry) =>
            t('planEditor.dragHandle', { name: exerciseName(entry.exerciseId) })
          }
          onMove={(from, to) => setDraft((current) => moveExercise(current, from, to))}
          renderItem={(entry) => (
            <View style={styles.reorderRow}>
              <Text variant="body" numberOfLines={1}>
                {exerciseName(entry.exerciseId)}
              </Text>
              <Text variant="caption" tone="secondary">
                {tCount('plan.sets', entry.sets.length)}
              </Text>
            </View>
          )}
        />
      ) : (
        draft.exercises.map((entry, index) => {
          // Never missing: plans reference exercises with ON DELETE RESTRICT and the lookup
          // includes archived ones. The check only narrows the type.
          const exercise = exercises.get(entry.exerciseId);
          return exercise === undefined ? null : (
            <ExerciseEditorCard
              key={entry.key}
              entry={entry}
              exercise={exercise}
              unit={settings.weightUnit}
              fallbackRest={exercise.restSeconds ?? settings.defaultRestSeconds}
              newKey={newKey}
              onChange={(update) => setDraft((current) => updateExerciseAt(current, index, update))}
              canLinkNext={
                index < draft.exercises.length - 1 && !linkedWithNext(draft.exercises, index)
              }
              onLinkNext={() => setDraft((current) => linkWithNext(current, index))}
              onUnlink={() => setDraft((current) => unlinkFromSuperset(current, index))}
              onRemove={() => setDraft((current) => removeExercise(current, index))}
            />
          );
        })
      )}

      {!reordering ? (
        <Button label={t('planEditor.addExercises')} icon={Plus} onPress={() => setPicking(true)} />
      ) : null}
      <Button label={t('common.save')} variant="solid" onPress={submit} />

      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onConfirm={(exerciseIds) => {
          setPicking(false);
          setDraft((current) => addExercises(current, exerciseIds, newKey));
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  sectionTitle: {
    flex: 1,
  },
  reorderRow: {
    gap: spacing.xxs,
  },
});
