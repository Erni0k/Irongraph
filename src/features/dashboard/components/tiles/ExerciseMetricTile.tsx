import { useRouter } from 'expo-router';
import { View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { useExercise } from '@/features/exercises/useExercises';
import { METRIC_DISPLAY, metricLabel } from '@/features/records/format';
import { useExerciseHistory } from '@/features/records/useRecords';
import { useSettings } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import type { ExerciseTileMetric, TileConfig } from '@/lib/dashboardTiles';
import { exerciseStats } from '@/lib/exerciseStats';
import { fieldContext } from '@/lib/setFields';
import { MetricValue, Text } from '@/ui';

import { tileTypeLabel } from '../../format';
import { TileCard, TileHint } from '../TileCard';

type ExerciseMetricTileProps = {
  config: TileConfig['exercise_metric'];
  /** Called for a tap when the exercise is gone, as there is nothing to open. */
  onEdit: () => void;
};

/** The all-time record of an exercise by one metric. */
export function ExerciseMetricTile({ config, onEdit }: ExerciseMetricTileProps) {
  const exercise = useExercise(config.exerciseId);
  if (exercise === null) {
    return (
      <TileCard title={tileTypeLabel('exercise_metric')} onPress={onEdit}>
        <TileHint>{t('tile.exerciseGone')}</TileHint>
      </TileCard>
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
      onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
    >
      {record === null ? (
        <TileHint>{t('tile.noExerciseResults')}</TileHint>
      ) : (
        <View>
          <MetricValue {...METRIC_DISPLAY[metric].quantity(record, context)} />
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {metricLabel(metric)}
          </Text>
        </View>
      )}
    </TileCard>
  );
}
