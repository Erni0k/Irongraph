import { useState } from 'react';

import type { Exercise } from '@/db/repositories/exercises';
import {
  EMPTY_FILTER,
  filterExercises,
  isFilterActive,
  type ExerciseFilter,
} from '@/lib/exerciseFilter';

export type ExerciseFilterState = {
  filter: ExerciseFilter;
  update: (patch: Partial<ExerciseFilter>) => void;
  reset: () => void;
  active: boolean;
  results: Exercise[];
};

/** Search and filter state for a list of exercises, with the matching ones. */
export function useExerciseFilter(exercises: readonly Exercise[]): ExerciseFilterState {
  const [filter, setFilter] = useState<ExerciseFilter>(EMPTY_FILTER);
  return {
    filter,
    update: (patch) => setFilter((current) => ({ ...current, ...patch })),
    reset: () => setFilter(EMPTY_FILTER),
    active: isFilterActive(filter),
    results: filterExercises(exercises, filter),
  };
}
