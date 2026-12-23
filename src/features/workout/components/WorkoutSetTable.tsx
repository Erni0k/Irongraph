import { Plus } from 'lucide-react-native';

import { data } from '@/db/client';
import type { Exercise } from '@/db/repositories/exercises';
import type { RecordNotice } from '@/features/records/components/RecordBanner';
import { t } from '@/i18n';
import { fieldContext, loggedFields } from '@/lib/setFields';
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

import { tickSet } from '../tickSet';
import { useInputChain } from '../useInputChain';
import { usePreviousSets } from '../useWorkoutReads';
import { workoutActions } from '../workoutStore';
import { inputKey, WorkoutSetHeader, WorkoutSetRow, type SetColumns } from './WorkoutSetRow';

type WorkoutSetTableProps = {
  entry: LoggedExercise;
  exercise: Exercise;
  settings: Pick<Settings, 'weightUnit' | 'rpeColumn'>;
  /** The set to do now, if it is one of this exercise's. */
  activeSetId: string | null;
  /** Called for every set ticked off or undone: with the records it broke, or null. */
  onRecords: (notice: RecordNotice | null) => void;
};

/** The sets of an exercise in the live workout: typing values, ticking off, adding a set. */
export function WorkoutSetTable({
  entry,
  exercise,
  settings,
  activeSetId,
  onRecords,
}: WorkoutSetTableProps) {
  const previous = matchPrevious(entry.sets, usePreviousSets(entry.exerciseId));
  const { type } = exercise;
  const columns: SetColumns = {
    type,
    fields: loggedFields(type, settings.rpeColumn),
    context: fieldContext(type, settings.weightUnit),
  };
  const inputs = useInputChain(
    entry.sets.flatMap((set) => columns.fields.map((field) => inputKey(set.id, field))),
  );

  const toggleDone = (set: LoggedSet) => {
    if (isDone(set)) {
      workoutActions.reopenSet(set.id);
      onRecords(null);
      return;
    }
    const result = tickSet(set.id);
    if (result === null) {
      return;
    }
    if (!result.done) {
      haptics.refuse();
      inputs.focus(inputKey(set.id, result.missing));
      return;
    }
    if (result.records.length > 0) {
      haptics.record();
      onRecords({ setId: set.id, exercise, records: result.records });
    } else {
      haptics.tick();
      onRecords(null);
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
