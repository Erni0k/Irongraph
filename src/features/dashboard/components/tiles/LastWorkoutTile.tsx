import { useRouter } from 'expo-router';

import type { HistoryWorkout } from '@/features/history/useHistory';
import { volumeText } from '@/features/sets/format';
import { useSetting } from '@/features/settings/useSettings';
import { t, tCount } from '@/i18n';
import type { TileSize } from '@/lib/tileGrid';

import { tileTypeLabel } from '../../format';
import { TileCard, TileDetail, TileTimeAgo } from '../TileCard';

type LastWorkoutTileProps = {
  /** Undefined before the first one. */
  workout: HistoryWorkout | undefined;
  size: TileSize;
};

/** What the latest workout was, its sets and when it ended; the wide tile adds its volume. */
export function LastWorkoutTile({ workout, size }: LastWorkoutTileProps) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  if (workout === undefined) {
    return (
      <TileCard
        title={tileTypeLabel('last_workout')}
        metric={null}
        detail={<TileDetail wrap>{t('tile.noWorkouts')}</TileDetail>}
        onPress={() => router.navigate('/plans')}
      />
    );
  }
  const { id, name, workingSets, volumeKg, endedAt } = workout;
  return (
    <TileCard
      title={name}
      metric={{ value: String(workingSets), unit: tCount('set.unit', workingSets) }}
      detail={
        <>
          {size === 'wide' ? <TileDetail>{volumeText(volumeKg, unit)}</TileDetail> : null}
          <TileTimeAgo time={endedAt} />
        </>
      }
      onPress={() => router.push({ pathname: '/workout/[id]', params: { id } })}
    />
  );
}
