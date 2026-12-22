import { NotebookPen } from 'lucide-react-native';
import { useState } from 'react';

import { data } from '@/db/client';
import type { Exercise } from '@/db/repositories/exercises';
import { ExerciseEditorCard } from '@/features/sets/ExerciseEditorCard';
import { SetEditorHeader, SetEditorRow } from '@/features/sets/SetEditorRow';
import { t } from '@/i18n';
import { fieldContext, loggedFields, VALUE_COLUMNS } from '@/lib/setFields';
import { labelSets } from '@/lib/setLabels';
import type { Settings } from '@/lib/settings';
import {
  addSet,
  removeSet,
  updateEntry,
  updateSet,
  type LoggedExercise,
  type WorkoutContent,
} from '@/lib/workoutContent';
import { TextField, useFocusAfterSheet, type SheetAction } from '@/ui';

type WorkoutExerciseEditorCardProps = {
  entry: LoggedExercise;
  exercise: Exercise;
  settings: Pick<Settings, 'weightUnit' | 'rpeColumn'>;
  /** Gets the update to run on the current exercises of the workout. */
  onEdit: (update: (content: WorkoutContent) => LoggedExercise[]) => void;
  /** Menu entries that depend on the neighbours, see `supersetActions`. */
  supersetActions: readonly SheetAction[];
  onRemove: () => void;
};

/** One exercise in the editor of a finished workout: its sets and its note. */
export function WorkoutExerciseEditorCard({
  entry,
  exercise,
  settings,
  onEdit,
  supersetActions,
  onRemove,
}: WorkoutExerciseEditorCardProps) {
  const [addingNote, setAddingNote] = useState(false);
  const noteInput = useFocusAfterSheet(addingNote);
  const noteShown = entry.note !== null || addingNote;
  // Ratings logged while the column was on can still be corrected after it is turned off.
  const withRpe = settings.rpeColumn || entry.sets.some((set) => set.rpe !== null);
  const fields = loggedFields(exercise.type, withRpe);
  const context = fieldContext(exercise.type, settings.weightUnit);

  const actions: SheetAction[] = [
    ...supersetActions,
    ...(noteShown
      ? []
      : [
          {
            key: 'note',
            label: t('workoutEditor.addExerciseNote'),
            icon: NotebookPen,
            onPress: () => setAddingNote(true),
          },
        ]),
  ];

  return (
    <ExerciseEditorCard
      exercise={exercise}
      supersetGroup={entry.supersetGroup}
      actions={actions}
      onRemove={onRemove}
      onAddSet={() =>
        onEdit((content) =>
          updateEntry(content, entry.id, (current) => addSet(current, data.newId())),
        )
      }
    >
      {noteShown ? (
        <TextField
          ref={noteInput}
          value={entry.note ?? ''}
          onChangeText={(note) =>
            onEdit((content) => updateEntry(content, entry.id, (current) => ({ ...current, note })))
          }
          placeholder={t('workoutEditor.exerciseNote')}
          accessibilityLabel={t('workoutEditor.exerciseNote')}
          multiline
        />
      ) : null}
      {entry.sets.length > 0 ? <SetEditorHeader fields={fields} context={context} /> : null}
      {labelSets(entry.sets).map(({ set, label }) => (
        <SetEditorRow
          key={set.id}
          label={label}
          setType={set.setType}
          fields={fields}
          context={context}
          valueOf={(field) => set[VALUE_COLUMNS[field]]}
          onChangeType={(setType) => onEdit((content) => updateSet(content, set.id, { setType }))}
          onChangeValue={(field, value) =>
            onEdit((content) => updateSet(content, set.id, { [VALUE_COLUMNS[field]]: value }))
          }
          onRemove={() => onEdit((content) => removeSet(content, set.id))}
        />
      ))}
    </ExerciseEditorCard>
  );
}
