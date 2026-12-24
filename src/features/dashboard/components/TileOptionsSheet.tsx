import { Move, Trash2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { data } from '@/db/client';
import {
  removeTile,
  resizeTile,
  updateTileConfig,
  type DashboardTile,
} from '@/db/repositories/dashboardTiles';
import { useExercise } from '@/features/exercises/useExercises';
import { metricLabel } from '@/features/records/format';
import { t } from '@/i18n';
import {
  EXERCISE_TILE_METRICS,
  hasTileSettings,
  TILE_TYPE_SIZES,
  type ExerciseTileMetric,
} from '@/lib/dashboardTiles';
import { ActionRows, ChoiceChips, Divider, Field, Sheet, ValueRow } from '@/ui';
import { spacing } from '@/ui/theme';

import { tileTypeLabel } from '../format';

export type ExerciseTile = Extract<DashboardTile, { type: 'exercise_metric' }>;

const METRIC_OPTIONS = EXERCISE_TILE_METRICS.map((value) => ({
  value,
  label: metricLabel(value),
}));

type TileOptionsSheetProps = {
  /** Null hides the sheet. */
  tile: DashboardTile | null;
  /** Called to choose another exercise. The owner hides the sheet. */
  onPickExercise: (tile: ExerciseTile) => void;
  /** Called to move the tiles around. */
  onRearrange: () => void;
  onClose: () => void;
};

/** What can be done with a tile: its size, what an exercise tile shows, its place. */
export function TileOptionsSheet({
  tile,
  onPickExercise,
  onRearrange,
  onClose,
}: TileOptionsSheetProps) {
  return (
    <Sheet
      visible={tile !== null}
      title={tile === null ? '' : tileTypeLabel(tile.type)}
      onClose={onClose}
    >
      {tile !== null ? (
        <>
          {hasTileSettings(tile.type) ? (
            <TileFields tile={tile} onPickExercise={onPickExercise} />
          ) : null}
          <ActionRows
            actions={[
              {
                key: 'rearrange',
                label: t('dashboard.rearrange'),
                icon: Move,
                onPress: onRearrange,
              },
              {
                key: 'remove',
                label: t('dashboard.removeThisTile'),
                icon: Trash2,
                onPress: () => removeTile(data, tile.id),
              },
            ]}
            onClose={onClose}
          />
        </>
      ) : null}
    </Sheet>
  );
}

type TileFieldsProps = Pick<TileOptionsSheetProps, 'onPickExercise'> & { tile: DashboardTile };

/** The settings of a tile that has any. */
function TileFields({ tile, onPickExercise }: TileFieldsProps) {
  return (
    <>
      <View style={styles.fields}>
        {tile.type === 'exercise_metric' ? (
          <ExerciseFields tile={tile} onPickExercise={() => onPickExercise(tile)} />
        ) : null}
        <SizeField tile={tile} />
      </View>
      <Divider />
    </>
  );
}

function SizeField({ tile }: { tile: DashboardTile }) {
  return (
    <Field label={t('tile.size')}>
      <ChoiceChips
        options={TILE_TYPE_SIZES[tile.type].map((value) => ({
          value,
          label: t(`tileSize.${value}`),
        }))}
        selected={tile.size}
        onSelect={(size) => resizeTile(data, tile.id, size)}
      />
    </Field>
  );
}

type ExerciseFieldsProps = { tile: ExerciseTile; onPickExercise: () => void };

function ExerciseFields({ tile: { id, type, config }, onPickExercise }: ExerciseFieldsProps) {
  const exercise = useExercise(config.exerciseId);
  const setMetric = (metric: ExerciseTileMetric) =>
    updateTileConfig(data, id, type, { ...config, metric });
  return (
    <>
      <ValueRow
        label={t('tile.exercise')}
        value={exercise?.name ?? t('tile.chooseExercise')}
        onPress={onPickExercise}
      />
      <Field label={t('tile.metric')}>
        <ChoiceChips options={METRIC_OPTIONS} selected={config.metric} onSelect={setMetric} />
      </Field>
    </>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: spacing.lg,
    paddingBottom: spacing.md,
  },
});
