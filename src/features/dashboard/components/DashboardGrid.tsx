import { useState } from 'react';

import { data } from '@/db/client';
import {
  addTile,
  removeTile,
  reorderTiles,
  updateTileConfig,
  type DashboardTile,
} from '@/db/repositories/dashboardTiles';
import type { Exercise } from '@/db/repositories/exercises';
import { SingleExercisePicker } from '@/features/exercises/ExercisePicker';
import { useHistory } from '@/features/history/useHistory';
import { t } from '@/i18n';
import { addableTileTypes, hasTileOptions, type TileType } from '@/lib/dashboardTiles';
import { LIFT_TYPES } from '@/lib/workoutStats';
import { DraggableTileGrid, haptics, useToday } from '@/ui';

import { tileTypeLabel } from '../format';
import { AddTile } from './AddTile';
import { AddTileSheet } from './AddTileSheet';
import { EditableTile } from './EditableTile';
import { TileContent } from './TileContent';
import { TileOptionsSheet, type ExerciseTile } from './TileOptionsSheet';

/** The step of adding or configuring a tile that is open on top of the grid. */
type EditStep =
  | { kind: 'add' }
  | { kind: 'options'; tileId: string }
  /** For an existing tile, or for a new one. */
  | { kind: 'exercise'; tile: ExerciseTile | null };

type DashboardGridProps = {
  tiles: readonly DashboardTile[];
  editing: boolean;
  onEdit: () => void;
};

/** The tiles, and everything that changes them while editing. */
export function DashboardGrid({ tiles, editing, onEdit }: DashboardGridProps) {
  const history = useHistory();
  const today = useToday();
  const [step, setStep] = useState<EditStep | null>(null);
  const close = () => setStep(null);

  const add = (type: TileType) => {
    if (type === 'exercise_metric') {
      setStep({ kind: 'exercise', tile: null });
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
      <DraggableTileGrid
        tiles={tiles}
        renderTile={(tile, moveActions) => (
          <EditableTile
            name={tileTypeLabel(tile.type)}
            editing={editing}
            moveActions={moveActions}
            onRemove={() => removeTile(data, tile.id)}
            onOptions={
              hasTileOptions(tile.type)
                ? () => setStep({ kind: 'options', tileId: tile.id })
                : undefined
            }
          >
            <TileContent tile={tile} history={history} today={today} onEdit={onEdit} />
          </EditableTile>
        )}
        lastTile={editing ? <AddTile onPress={() => setStep({ kind: 'add' })} /> : null}
        onLift={() => {
          haptics.tick();
          onEdit();
        }}
        onReorder={(ids) => reorderTiles(data, ids)}
      />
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
        onPickExercise={(tile) => setStep({ kind: 'exercise', tile })}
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
