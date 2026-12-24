import { data } from '@/db/client';
import { addTile, updateTileConfig, type DashboardTile } from '@/db/repositories/dashboardTiles';
import type { Exercise } from '@/db/repositories/exercises';
import { SingleExercisePicker } from '@/features/exercises/ExercisePicker';
import { t } from '@/i18n';
import { addableTileTypes, type TileType } from '@/lib/dashboardTiles';
import { LIFT_TYPES } from '@/lib/workoutStats';

import { AddTileSheet } from './AddTileSheet';
import { TileOptionsSheet, type ExerciseTile } from './TileOptionsSheet';

/** The step of adding or changing a tile that is open on top of the dashboard. */
export type TileStep =
  | { kind: 'add' }
  | { kind: 'options'; tileId: string }
  /** For an existing tile, or for a new one. */
  | { kind: 'exercise'; tile: ExerciseTile | null };

type DashboardSheetsProps = {
  tiles: readonly DashboardTile[];
  /** Null hides everything. */
  step: TileStep | null;
  onStep: (step: TileStep | null) => void;
  /** Called to move the tiles around. */
  onEdit: () => void;
};

/** The sheets that add tiles and change a single one. */
export function DashboardSheets({ tiles, step, onStep, onEdit }: DashboardSheetsProps) {
  const close = () => onStep(null);

  const add = (type: TileType) => {
    if (type === 'exercise_metric') {
      onStep({ kind: 'exercise', tile: null });
    } else {
      addTile(data, type);
    }
  };

  const pickExercise = (tile: ExerciseTile | null, { id: exerciseId }: Exercise) => {
    if (tile === null) {
      addTile(data, 'exercise_metric', { exerciseId, metric: 'e1rm' });
    } else {
      updateTileConfig(data, tile.id, tile.type, { ...tile.config, exerciseId });
    }
    close();
  };

  return (
    <>
      <AddTileSheet
        visible={step?.kind === 'add'}
        types={addableTileTypes(tiles)}
        onAdd={add}
        onClose={close}
      />
      <TileOptionsSheet
        tile={
          (step?.kind === 'options' ? tiles.find(({ id }) => id === step.tileId) : undefined) ??
          null
        }
        onPickExercise={(tile) => onStep({ kind: 'exercise', tile })}
        onRearrange={onEdit}
        onClose={close}
      />
      <SingleExercisePicker
        visible={step?.kind === 'exercise'}
        title={t('tile.chooseExercise')}
        types={LIFT_TYPES}
        onPick={(exercise) => step?.kind === 'exercise' && pickExercise(step.tile, exercise)}
        onClose={close}
      />
    </>
  );
}
