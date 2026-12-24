import { useRouter } from 'expo-router';

import type { HistoryWorkout } from '@/features/history/useHistory';
import { volumeQuantity } from '@/features/sets/format';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import type { Day } from '@/lib/calendar';
import type { TileShape } from '@/lib/tileGrid';
import { volumeInLastWeek } from '@/lib/workoutPeriods';

import { TileCard, TileDetail } from '../TileCard';

type VolumeTileProps = {
  workouts: readonly HistoryWorkout[];
  today: Day;
  shape: TileShape;
};

/** The volume of the last seven days. */
export function VolumeTile({ workouts, today, shape }: VolumeTileProps) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  return (
    <TileCard
      title={t('tile.totalVolume')}
      detail={<TileDetail>{t('tile.last7Days')}</TileDetail>}
      metric={volumeQuantity(volumeInLastWeek(workouts, today), unit)}
      shape={shape}
      onPress={() => router.navigate('/stats')}
    />
  );
}
