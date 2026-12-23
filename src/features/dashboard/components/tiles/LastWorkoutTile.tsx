import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { HistoryWorkout } from '@/features/history/useHistory';
import { totalsText } from '@/features/sets/format';
import { useSetting } from '@/features/settings/useSettings';
import type { TileSize } from '@/lib/tileGrid';
import { Text, TimeAgo } from '@/ui';
import { t } from '@/i18n';
import { spacing } from '@/ui/theme';

import { tileTypeLabel } from '../../format';
import { TileCard, TileHint } from '../TileCard';

type LastWorkoutTileProps = {
  /** Undefined before the first one. */
  workout: HistoryWorkout | undefined;
  size: TileSize;
};

/** What the latest workout was and when it ended; the wide tile adds what it came to. */
export function LastWorkoutTile({ workout, size }: LastWorkoutTileProps) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  const title = tileTypeLabel('last_workout');
  if (workout === undefined) {
    return (
      <TileCard title={title} onPress={() => router.navigate('/plans')}>
        <TileHint>{t('tile.noWorkouts')}</TileHint>
      </TileCard>
    );
  }
  return (
    <TileCard
      title={title}
      onPress={() => router.push({ pathname: '/workout/[id]', params: { id: workout.id } })}
    >
      <View style={styles.details}>
        <Text variant="title" numberOfLines={2}>
          {workout.name}
        </Text>
        {size === 'wide' ? (
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {totalsText(workout, unit)}
          </Text>
        ) : null}
        <TimeAgo time={workout.endedAt} variant="caption" tone="secondary" numberOfLines={1} />
      </View>
    </TileCard>
  );
}

const styles = StyleSheet.create({
  details: {
    gap: spacing.xxs,
  },
});
