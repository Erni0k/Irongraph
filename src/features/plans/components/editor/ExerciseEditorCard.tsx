import { Ellipsis, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { SupersetBadge } from '@/features/sets/SupersetBadge';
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
import { fieldContext, measureFields } from '@/lib/setFields';
import type { WeightUnit } from '@/lib/units';
import { ActionSheet, Button, Card, IconButton, Text, type SheetAction } from '@/ui';
import { spacing } from '@/ui/theme';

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
  /** Menu entries that depend on the neighbours, see `supersetActions`. */
  supersetActions: readonly SheetAction[];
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
  supersetActions,
  onRemove,
}: ExerciseEditorCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const fields = measureFields(exercise.type);
  const context = fieldContext(exercise.type, unit);
  const labelled = labelSets(entry.sets);

  const actions: SheetAction[] = [
    ...supersetActions,
    {
      key: 'remove',
      label: t('exerciseList.remove'),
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
          accessibilityLabel={t('exerciseList.actions', { name: exercise.name })}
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
        label={t('set.add')}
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
