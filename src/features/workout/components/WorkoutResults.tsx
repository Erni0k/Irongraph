import { StyleSheet, View } from 'react-native';

import type { FinishedWorkoutDetail } from '@/db/repositories/workouts';
import { WorkoutRecordsCard } from '@/features/records/components/WorkoutRecordsCard';
import { volumeQuantity, type Quantity } from '@/features/sets/format';
import { t } from '@/i18n';
import { formatElapsed, workoutSeconds } from '@/lib/duration';
import type { WeightUnit } from '@/lib/units';
import { workoutTotals } from '@/lib/workoutStats';
import { MetricValue, Text, Tile, TileGrid } from '@/ui';

type WorkoutResultsProps = {
  workout: FinishedWorkoutDetail;
  unit: WeightUnit;
};

/** What a finished workout came to: duration, sets, volume and the records it broke. */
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
                {...volumeQuantity(totals.volumeKg, unit)}
              />
            </Tile>
          </>
        )}
      </TileGrid>
      <WorkoutRecordsCard workout={workout} unit={unit} />
    </>
  );
}

type MetricProps = Quantity & { label: string };

function Metric({ label, ...quantity }: MetricProps) {
  return (
    <View style={styles.metric}>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
      <MetricValue {...quantity} />
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    justifyContent: 'space-between',
  },
});
