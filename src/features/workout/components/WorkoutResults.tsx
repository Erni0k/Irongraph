import type { FinishedWorkoutDetail } from '@/db/repositories/workouts';
import { WorkoutRecordsCard } from '@/features/records/components/WorkoutRecordsCard';
import { volumeQuantity, type Quantity } from '@/features/sets/format';
import { t } from '@/i18n';
import { formatElapsed, workoutSeconds } from '@/lib/duration';
import type { TileShape } from '@/lib/tileGrid';
import type { WeightUnit } from '@/lib/units';
import { workoutTotals } from '@/lib/workoutStats';
import { Tile, TileFace, TileGrid } from '@/ui';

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
            <ResultTile
              shape="small"
              gridWidth={gridWidth}
              title={t('workoutResults.duration')}
              metric={{ value: formatElapsed(workoutSeconds(workout)) }}
            />
            <ResultTile
              shape="small"
              gridWidth={gridWidth}
              title={t('workoutResults.sets')}
              metric={{ value: String(totals.workingSets) }}
            />
            <ResultTile
              shape="low"
              gridWidth={gridWidth}
              title={t('workoutResults.volume')}
              metric={volumeQuantity(totals.volumeKg, unit)}
            />
          </>
        )}
      </TileGrid>
      <WorkoutRecordsCard workout={workout} unit={unit} />
    </>
  );
}

type ResultTileProps = {
  shape: TileShape;
  gridWidth: number;
  title: string;
  metric: Quantity;
};

function ResultTile({ shape, gridWidth, title, metric }: ResultTileProps) {
  return (
    <Tile shape={shape} gridWidth={gridWidth}>
      <TileFace title={title} metric={metric} shape={shape} />
    </Tile>
  );
}
