import { useRouter } from 'expo-router';

import type { HistoryWorkout } from '@/features/history/useHistory';
import { t } from '@/i18n';
import { weekOf, type Day } from '@/lib/calendar';
import { workoutsInWeek } from '@/lib/workoutPeriods';

import { TileCard, TileDetail } from '../TileCard';
import { WeekRing } from '../WeekRing';

type WorkoutsWeekTileProps = {
  workouts: readonly HistoryWorkout[];
  today: Day;
};

/** The number of workouts since Monday. */
export function WorkoutsWeekTile({ workouts, today }: WorkoutsWeekTileProps) {
  const router = useRouter();
  return (
    <TileCard
      title={t('tile.workouts')}
      detail={<TileDetail>{t('tile.thisWeek')}</TileDetail>}
      onPress={() => router.navigate('/history')}
    >
      <WeekRing workouts={workoutsInWeek(workouts, weekOf(today)).length} />
    </TileCard>
  );
}
