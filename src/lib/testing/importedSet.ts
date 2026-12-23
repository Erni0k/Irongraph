import type { ImportedSet } from '../workoutImport';

/** An imported set with no values unless given. */
export const makeImportedSet = (values: Partial<ImportedSet> = {}): ImportedSet => ({
  setType: 'normal',
  weightKg: null,
  reps: null,
  durationS: null,
  distanceM: null,
  rpe: null,
  ...values,
});
