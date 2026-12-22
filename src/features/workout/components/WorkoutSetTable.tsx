import { Plus } from 'lucide-react-native';

import { data } from '@/db/client';
import { t } from '@/i18n';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import { fieldContext, measureFields } from '@/lib/setFields';
import { labelSets } from '@/lib/setLabels';
import { matchPrevious } from '@/lib/setLogging';
import type { Settings } from '@/lib/settings';
import {
  addSet,
  isDone,
  removeSet,
  updateEntry,
  updateSet,
  type LoggedExercise,
  type LoggedSet,
} from '@/lib/workoutContent';
import { Button, haptics } from '@/ui';

import { useInputChain } from '../useInputChain';
import { usePreviousSets } from '../useWorkoutReads';
import { workoutActions } from '../workoutStore';
import { inputKey, WorkoutSetHeader, WorkoutSetRow, type SetColumns } from './WorkoutSetRow';

type WorkoutSetTableProps = {
  entry: LoggedExercise;
  type: ExerciseType;
  settings: Pick<Settings, 'weightUnit' | 'rpeColumn'>;
  /** The set to do now, if it is one of this exercise's. */
  activeSetId: string | null;
};

/** The sets of an exercise in the live workout: typing values, ticking off, adding a set. */
export function WorkoutSetTable({ entry, type, settings, activeSetId }: WorkoutSetTableProps) {
  const previous = matchPrevious(entry.sets, usePreviousSets(entry.exerciseId));
  const columns: SetColumns = {
    type,
    fields: settings.rpeColumn ? [...measureFields(type), 'rpe'] : measureFields(type),
    context: fieldContext(type, settings.weightUnit),
  };
  const inputs = useInputChain(
    entry.sets.flatMap((set) => columns.fields.map((field) => inputKey(set.id, field))),
  );

  const toggleDone = (set: LoggedSet) => {
    if (isDone(set)) {
      workoutActions.reopenSet(set.id);
      return;
    }
    const completion = workoutActions.completeSet(set.id);
    if (completion?.done) {
      haptics.tick();
    } else if (completion !== null) {
      haptics.refuse();
      inputs.focus(inputKey(set.id, completion.missing));
    }
  };

  return (
    <>
      {entry.sets.length > 0 ? <WorkoutSetHeader columns={columns} /> : null}
      {labelSets(entry.sets).map(({ set, label }, index) => (
        <WorkoutSetRow
          key={set.id}
          set={set}
          label={label}
          previous={previous[index] ?? null}
          active={set.id === activeSetId}
          columns={columns}
          inputs={inputs}
          onChange={(patch) => workoutActions.edit((content) => updateSet(content, set.id, patch))}
          onToggleDone={() => toggleDone(set)}
          onRemove={() => workoutActions.edit((content) => removeSet(content, set.id))}
        />
      ))}
      <Button
        label={t('set.add')}
        icon={Plus}
        variant="plain"
        onPress={() =>
          workoutActions.edit((content) =>
            updateEntry(content, entry.id, (current) => addSet(current, data.newId())),
          )
        }
      />
    </>
  );
}
