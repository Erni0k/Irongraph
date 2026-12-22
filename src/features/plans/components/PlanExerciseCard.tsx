import type { PlanDetail } from '@/db/repositories/plans';
import { ExerciseSetsCard } from '@/features/sets/ExerciseSetsCard';
import { setTargetsText } from '@/features/sets/format';
import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import type { WeightUnit } from '@/lib/units';

type PlanExerciseCardProps = {
  entry: PlanDetail['exercises'][number];
  unit: WeightUnit;
};

/** One exercise of a plan, read-only: superset, rest override and every set's targets. */
export function PlanExerciseCard({ entry, unit }: PlanExerciseCardProps) {
  const { exercise, supersetGroup, restSeconds, sets } = entry;
  return (
    <ExerciseSetsCard
      exercise={exercise}
      supersetGroup={supersetGroup}
      caption={restSeconds === null ? null : t('plan.rest', { time: formatElapsed(restSeconds) })}
      sets={sets}
      setText={(set) => setTargetsText(set, exercise.type, unit)}
    />
  );
}
