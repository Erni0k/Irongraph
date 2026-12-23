import { useRouter } from 'expo-router';

import type { HistoryWorkout } from '@/features/history/useHistory';
import { DAYS_PER_WEEK, weekOf, type Day } from '@/lib/calendar';
import { workoutsInWeek } from '@/lib/workoutPeriods';
import { Ring } from '@/ui';

import { tileTypeLabel } from '../../format';
import { TileCard } from '../TileCard';

type WorkoutsWeekTileProps = {
  workouts: readonly HistoryWorkout[];
  today: Day;
};

/** The workouts since Monday in a ring that a workout on each day would fill. */
export function WorkoutsWeekTile({ workouts, today }: WorkoutsWeekTileProps) {
  const router = useRouter();
  const count = workoutsInWeek(workouts, weekOf(today)).length;
  return (
    <TileCard title={tileTypeLabel('workouts_week')} onPress={() => router.navigate('/history')}>
      <Ring progress={count / DAYS_PER_WEEK} label={String(count)} />
    </TileCard>
  );
}
