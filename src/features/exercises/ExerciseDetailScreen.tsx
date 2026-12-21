import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Archive,
  ArchiveRestore,
  ChartColumn,
  Pencil,
  Trash2,
  type LucideIcon,
} from 'lucide-react-native';
import { Alert, StyleSheet, View } from 'react-native';

import { data } from '@/db/client';
import {
  deleteExercise,
  setExerciseArchived,
  updateExercise,
  type Exercise,
  type ExercisePatch,
} from '@/db/repositories/exercises';
import { t, type TranslationKey } from '@/i18n';
import { categoryLabel, equipmentLabel, muscleList } from '@/i18n/labels';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import { exerciseRemoval, type ExerciseRemoval } from '@/lib/exerciseRemoval';
import {
  BackButton,
  Button,
  Card,
  Divider,
  IconButton,
  PlaceholderCard,
  Screen,
  SingleSelectField,
  Text,
  ValueRow,
} from '@/ui';
import { spacing } from '@/ui/theme';

import { ExerciseNotFound } from './components/ExerciseNotFound';
import { PinnedNoteCard } from './components/PinnedNoteCard';
import { RestTimerCard } from './components/RestTimerCard';
import { confirmTypeChange } from './confirmTypeChange';
import { exerciseTypeOptions } from './options';
import { useExercise, useExerciseInUse } from './useExercises';

export function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const exercise = useExercise(id);
  const inUse = useExerciseInUse(id);

  if (exercise === null) {
    return <ExerciseNotFound />;
  }

  const update = (patch: ExercisePatch) => updateExercise(data, exercise.id, patch);

  return (
    <Screen
      title={exercise.name}
      titleLines={3}
      leading={<BackButton />}
      actions={
        exercise.source === 'custom' ? (
          <IconButton
            icon={Pencil}
            accessibilityLabel={t('exercise.edit')}
            onPress={() =>
              router.push({ pathname: '/exercise/edit/[id]', params: { id: exercise.id } })
            }
          />
        ) : null
      }
    >
      {exercise.archived ? (
        <Text variant="caption" tone="secondary">
          {t('exercise.archivedNotice')}
        </Text>
      ) : null}
      <DetailsCard
        exercise={exercise}
        onChangeType={async (type) => {
          if (await confirmTypeChange(inUse)) {
            update({ type });
          }
        }}
      />
      <PinnedNoteCard key={exercise.id} note={exercise.note} onSave={(note) => update({ note })} />
      <RestTimerCard
        restSeconds={exercise.restSeconds}
        onChange={(restSeconds) => update({ restSeconds })}
      />
      <PlaceholderCard
        icon={ChartColumn}
        title={t('exercise.statsTitle')}
        message={t('exercise.statsMessage')}
      />
      {exercise.instructions.length > 0 ? <InstructionsCard steps={exercise.instructions} /> : null}
      {exercise.archived ? (
        <Button
          label={t('exercise.restore')}
          icon={ArchiveRestore}
          onPress={() => setExerciseArchived(data, exercise.id, false)}
        />
      ) : (
        <RemoveButton
          removal={exerciseRemoval(exercise, inUse)}
          onConfirm={() => {
            if (deleteExercise(data, exercise.id) === 'deleted') {
              router.back();
            }
          }}
        />
      )}
    </Screen>
  );
}

type DetailsCardProps = {
  exercise: Exercise;
  onChangeType: (type: ExerciseType) => void;
};

/** Type, muscles and equipment. The type can be changed on every exercise. */
function DetailsCard({ exercise, onChangeType }: DetailsCardProps) {
  const none = t('exercise.none');
  return (
    <Card>
      <SingleSelectField
        label={t('exercise.type')}
        options={exerciseTypeOptions}
        selected={exercise.type}
        onSelect={onChangeType}
      />
      <Divider />
      <ValueRow
        label={t('exercise.primaryMuscles')}
        value={muscleList(exercise.primaryMuscles, none)}
      />
      <Divider />
      <ValueRow
        label={t('exercise.secondaryMuscles')}
        value={muscleList(exercise.secondaryMuscles, none)}
      />
      <Divider />
      <ValueRow
        label={t('exercise.equipment')}
        value={exercise.equipment === null ? none : equipmentLabel(exercise.equipment)}
      />
      {exercise.category !== null ? (
        <>
          <Divider />
          <ValueRow label={t('exercise.category')} value={categoryLabel(exercise.category)} />
        </>
      ) : null}
    </Card>
  );
}

function InstructionsCard({ steps }: { steps: readonly string[] }) {
  return (
    <Card style={styles.instructions}>
      <Text variant="headline">{t('exercise.instructions')}</Text>
      {steps.map((step, index) => (
        <View key={index} style={styles.step}>
          <Text variant="callout" tone="tertiary" style={styles.stepNumber}>
            {index + 1}
          </Text>
          <Text variant="body" tone="secondary" style={styles.stepText}>
            {step}
          </Text>
        </View>
      ))}
    </Card>
  );
}

/** Texts and icon of the remove action for each way an exercise can be removed. */
const REMOVAL_UI = {
  delete: {
    title: 'exercise.deleteTitle',
    message: 'exercise.deleteMessage',
    label: 'exercise.delete',
    icon: Trash2,
  },
  archive: {
    title: 'exercise.archiveTitle',
    message: 'exercise.archiveMessage',
    label: 'exercise.archive',
    icon: Archive,
  },
} as const satisfies Record<
  ExerciseRemoval,
  { title: TranslationKey; message: TranslationKey; label: TranslationKey; icon: LucideIcon }
>;

type RemoveButtonProps = {
  removal: ExerciseRemoval;
  onConfirm: () => void;
};

/** Delete or archive, after a confirmation that says which one will happen. */
function RemoveButton({ removal, onConfirm }: RemoveButtonProps) {
  const { title, message, label, icon } = REMOVAL_UI[removal];
  const onPress = () =>
    Alert.alert(t(title), t(message), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t(label), style: 'destructive', onPress: onConfirm },
    ]);
  return <Button label={t(label)} icon={icon} onPress={onPress} />;
}

const styles = StyleSheet.create({
  instructions: {
    gap: spacing.md,
  },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stepNumber: {
    minWidth: spacing.lg,
  },
  stepText: {
    flex: 1,
  },
});
