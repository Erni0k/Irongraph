import { useRouter } from 'expo-router';

import type { Exercise } from '@/db/repositories/exercises';
import { useExercise } from '@/features/exercises/useExercises';
import { METRIC_DISPLAY, metricLabel } from '@/features/records/format';
import { useExerciseHistory } from '@/features/records/useRecords';
import { useSettings } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import type { ExerciseTileMetric, TileConfig } from '@/lib/dashboardTiles';
import { exerciseStats } from '@/lib/exerciseStats';
import { fieldContext } from '@/lib/setFields';

import { tileTypeLabel } from '../../format';
import { TileCard, TileDetail } from '../TileCard';

type ExerciseMetricTileProps = {
  config: TileConfig['exercise_metric'];
  /** Called for a tap when the exercise is gone, as there is nothing to open. */
  onOptions: () => void;
};

/** The all-time record of an exercise by one metric. */
export function ExerciseMetricTile({ config, onOptions }: ExerciseMetricTileProps) {
  const exercise = useExercise(config.exerciseId);
  if (exercise === null) {
    return (
      <TileCard
        title={tileTypeLabel('exercise_metric')}
        metric={null}
        detail={<TileDetail wrap>{t('tile.exerciseGone')}</TileDetail>}
        onPress={onOptions}
      />
    );
  }
  return <RecordTile exercise={exercise} metric={config.metric} />;
}

type RecordTileProps = { exercise: Exercise; metric: ExerciseTileMetric };

function RecordTile({ exercise, metric }: RecordTileProps) {
  const router = useRouter();
  const { weightUnit, e1rmFormula } = useSettings();
  const history = useExerciseHistory(exercise.id);
  const record = exerciseStats(history, exercise.type, e1rmFormula).records[metric];
  const context = fieldContext(exercise.type, weightUnit);
  return (
    <TileCard
      title={exercise.name}
      metric={record === null ? null : METRIC_DISPLAY[metric].quantity(record, context)}
      detail={
        <TileDetail>
          {record === null ? t('tile.noExerciseResults') : metricLabel(metric)}
        </TileDetail>
      }
      onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
    />
  );
}
