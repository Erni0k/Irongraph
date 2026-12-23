import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { HistoryWorkout } from '@/features/history/useHistory';
import { volumeQuantity } from '@/features/sets/format';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import type { Day } from '@/lib/calendar';
import type { TileSize } from '@/lib/tileGrid';
import { dailyVolumes } from '@/lib/workoutPeriods';
import { MetricValue, UprightBars } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { tileTypeLabel } from '../../format';
import { TileCard, TileHint } from '../TileCard';

type VolumeTileProps = {
  workouts: readonly HistoryWorkout[];
  today: Day;
  size: TileSize;
};

/** The volume of the last seven days; the wide tile adds a bar for each day. */
export function VolumeTile({ workouts, today, size }: VolumeTileProps) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  const volumes = dailyVolumes(workouts, today);
  const total = volumes.reduce((sum, volume) => sum + volume, 0);
  return (
    <TileCard title={tileTypeLabel('volume_7d')} onPress={() => router.navigate('/stats')}>
      {workouts.length === 0 ? (
        <TileHint>{t('tile.noVolume')}</TileHint>
      ) : (
        <View style={styles.row}>
          <View style={styles.total}>
            <MetricValue {...volumeQuantity(total, unit)} />
          </View>
          {size === 'wide' ? (
            <UprightBars
              values={volumes}
              max={Math.max(...volumes)}
              width={layout.volumeBarsWidth}
              height={layout.volumeBarsHeight}
            />
          ) : null}
        </View>
      )}
    </TileCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  total: {
    flex: 1,
  },
});
