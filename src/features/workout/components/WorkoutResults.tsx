import { Trophy } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { FinishedWorkoutDetail } from '@/db/repositories/workouts';
import { volumeText } from '@/features/sets/format';
import { t } from '@/i18n';
import { formatElapsed, workoutSeconds } from '@/lib/duration';
import type { WeightUnit } from '@/lib/units';
import { workoutTotals } from '@/lib/workoutStats';
import { PlaceholderCard, Text, Tile, TileGrid } from '@/ui';

type WorkoutResultsProps = {
  workout: FinishedWorkoutDetail;
  unit: WeightUnit;
};

/** What a finished workout came to: duration, sets, volume and its records. */
export function WorkoutResults({ workout, unit }: WorkoutResultsProps) {
  const totals = workoutTotals(
    workout.exercises.map(({ exercise, sets }) => ({ type: exercise.type, sets })),
  );
  return (
    <>
      <TileGrid>
        {(gridWidth) => (
          <>
            <Tile size="small" gridWidth={gridWidth}>
              <Metric
                label={t('workoutResults.duration')}
                value={formatElapsed(workoutSeconds(workout))}
              />
            </Tile>
            <Tile size="small" gridWidth={gridWidth}>
              <Metric label={t('workoutResults.sets')} value={String(totals.workingSets)} />
            </Tile>
            <Tile size="wide" gridWidth={gridWidth}>
              <Metric
                label={t('workoutResults.volume')}
                value={volumeText(totals.volumeKg, unit)}
              />
            </Tile>
          </>
        )}
      </TileGrid>
      <PlaceholderCard
        icon={Trophy}
        title={t('workoutResults.recordsTitle')}
        message={t('workoutResults.recordsMessage')}
      />
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
      <Text variant="metric" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    justifyContent: 'space-between',
  },
});
