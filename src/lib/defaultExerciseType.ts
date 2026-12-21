import type { Category, Equipment, ExerciseType, Force } from './exerciseCatalog';

export type ExerciseTypeHints = {
  category: Category | null;
  equipment: Equipment | null;
  force: Force | null;
};

/**
 * Default measurement type of a library exercise (SPEC §4), derived from its category,
 * equipment and force. The user can change it afterwards.
 *
 * - stretching is held for time,
 * - cardio is logged as distance and time,
 * - static body-weight holds (plank, side bridge, isometrics) are held for time,
 * - other body-weight exercises are reps with optional added load or assistance; so are
 *   plyometrics with "other" equipment, which in the library means boxes, cones and hurdles,
 * - everything else is weight × reps.
 */
export function defaultExerciseType({
  category,
  equipment,
  force,
}: ExerciseTypeHints): ExerciseType {
  if (category === 'stretching') {
    return 'duration';
  }
  if (category === 'cardio') {
    return 'distance_duration';
  }
  if (equipment === 'body_only') {
    return force === 'static' ? 'duration' : 'bodyweight_reps';
  }
  if (category === 'plyometrics' && equipment === 'other') {
    return 'bodyweight_reps';
  }
  return 'weight_reps';
}
