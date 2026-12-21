import { Ellipsis, Link2, Plus, Trash2, Unlink2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import {
  addSet,
  removeSet,
  updateSet,
  withRest,
  type DraftExercise,
  type KeySource,
} from '@/lib/planDraft';
import { labelSets } from '@/lib/setLabels';
import { isSignedWeight, targetFields } from '@/lib/setTargets';
import type { WeightUnit } from '@/lib/units';
import { ActionSheet, Button, Card, IconButton, Text, type SheetAction } from '@/ui';
import { spacing } from '@/ui/theme';

import { SupersetBadge } from '../SupersetBadge';
import { RestRow } from './RestRow';
import { SetColumnHeader, SetRow } from './SetRow';

type ExerciseEditorCardProps = {
  entry: DraftExercise;
  exercise: Exercise;
  unit: WeightUnit;
  /** Rest the exercise gets without an override in the plan. */
  fallbackRest: number;
  newKey: KeySource;
  /** Changes to this exercise alone: its rest and sets. */
  onChange: (update: (exercise: DraftExercise) => DraftExercise) => void;
  /** Whether an exercise follows that is not in this exercise's superset yet. */
  canLinkNext: boolean;
  onLinkNext: () => void;
  onUnlink: () => void;
  onRemove: () => void;
};

/** One exercise in the plan editor: superset actions, rest override and its sets. */
export function ExerciseEditorCard({
  entry,
  exercise,
  unit,
  fallbackRest,
  newKey,
  onChange,
  canLinkNext,
  onLinkNext,
  onUnlink,
  onRemove,
}: ExerciseEditorCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const fields = targetFields(exercise.type);
  const context = { unit, signedWeight: isSignedWeight(exercise.type) };
  const labelled = labelSets(entry.sets);

  const actions: SheetAction[] = [
    ...(canLinkNext
      ? [
          {
            key: 'link',
            label: t('planEditor.linkNext'),
            icon: Link2,
            onPress: onLinkNext,
          },
        ]
      : []),
    ...(entry.supersetGroup !== null
      ? [
          {
            key: 'unlink',
            label: t('planEditor.unlink'),
            icon: Unlink2,
            onPress: onUnlink,
          },
        ]
      : []),
    {
      key: 'remove',
      label: t('planEditor.removeExercise'),
      icon: Trash2,
      onPress: onRemove,
    },
  ];

  return (
    <Card style={styles.card}>
      <SupersetBadge group={entry.supersetGroup} />
      <View style={styles.header}>
        <Text variant="headline" style={styles.name}>
          {exercise.name}
        </Text>
        <IconButton
          icon={Ellipsis}
          accessibilityLabel={t('planEditor.exerciseActions', { name: exercise.name })}
          onPress={() => setMenuOpen(true)}
        />
      </View>
      <RestRow
        restSeconds={entry.restSeconds}
        fallbackSeconds={fallbackRest}
        onChange={(restSeconds) => onChange((current) => withRest(current, restSeconds))}
      />
      {entry.sets.length > 0 ? <SetColumnHeader fields={fields} context={context} /> : null}
      {labelled.map(({ set, label }, setIndex) => (
        <SetRow
          key={set.key}
          set={set}
          label={label}
          fields={fields}
          context={context}
          onChange={(patch) => onChange((current) => updateSet(current, setIndex, patch))}
          onRemove={() => onChange((current) => removeSet(current, setIndex))}
        />
      ))}
      <Button
        label={t('planEditor.addSet')}
        icon={Plus}
        variant="plain"
        onPress={() => onChange((current) => addSet(current, newKey))}
      />
      <ActionSheet
        visible={menuOpen}
        title={exercise.name}
        actions={actions}
        onClose={() => setMenuOpen(false)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  name: {
    flex: 1,
  },
});
