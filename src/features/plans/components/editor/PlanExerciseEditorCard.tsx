import type { Exercise } from '@/db/repositories/exercises';
import { ExerciseEditorCard } from '@/features/sets/ExerciseEditorCard';
import { SetEditorHeader, SetEditorRow } from '@/features/sets/SetEditorRow';
import {
  addSet,
  removeSet,
  updateSet,
  withRest,
  type DraftExercise,
  type KeySource,
} from '@/lib/planDraft';
import { fieldContext, measureFields, TARGET_COLUMNS } from '@/lib/setFields';
import { labelSets } from '@/lib/setLabels';
import type { WeightUnit } from '@/lib/units';
import type { SheetAction } from '@/ui';

import { RestRow } from './RestRow';

type PlanExerciseEditorCardProps = {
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
export function PlanExerciseEditorCard({
  entry,
  exercise,
  unit,
  fallbackRest,
  newKey,
  onChange,
  supersetActions,
  onRemove,
}: PlanExerciseEditorCardProps) {
  const fields = measureFields(exercise.type);
  const context = fieldContext(exercise.type, unit);
  return (
    <ExerciseEditorCard
      exercise={exercise}
      supersetGroup={entry.supersetGroup}
      actions={supersetActions}
      onRemove={onRemove}
      onAddSet={() => onChange((current) => addSet(current, newKey))}
    >
      <RestRow
        restSeconds={entry.restSeconds}
        fallbackSeconds={fallbackRest}
        onChange={(restSeconds) => onChange((current) => withRest(current, restSeconds))}
      />
      {entry.sets.length > 0 ? <SetEditorHeader fields={fields} context={context} /> : null}
      {labelSets(entry.sets).map(({ set, label }, setIndex) => (
        <SetEditorRow
          key={set.key}
          label={label}
          setType={set.setType}
          fields={fields}
          context={context}
          valueOf={(field) => set[TARGET_COLUMNS[field]]}
          onChangeType={(setType) =>
            onChange((current) => updateSet(current, setIndex, { setType }))
          }
          onChangeValue={(field, value) =>
            onChange((current) => updateSet(current, setIndex, { [TARGET_COLUMNS[field]]: value }))
          }
          onRemove={() => onChange((current) => removeSet(current, setIndex))}
        />
      ))}
    </ExerciseEditorCard>
  );
}
