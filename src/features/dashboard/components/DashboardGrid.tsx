import { data } from '@/db/client';
import { removeTile, reorderTiles } from '@/db/repositories/dashboardTiles';
import { useHistory } from '@/features/history/useHistory';
import { DraggableTileGrid, haptics, useToday } from '@/ui';

import { tileTypeLabel } from '../format';
import type { PlacedTile } from '../useDashboardTiles';
import { AddTile } from './AddTile';
import { EditableTile } from './EditableTile';
import { TileContent } from './TileContent';

type DashboardGridProps = {
  tiles: readonly PlacedTile[];
  editing: boolean;
  onEdit: () => void;
  onAdd: () => void;
  onOptions: (tileId: string) => void;
};

/** The tiles, which can be moved and removed while editing. */
export function DashboardGrid({ tiles, editing, onEdit, onAdd, onOptions }: DashboardGridProps) {
  const history = useHistory();
  const today = useToday();
  return (
    <DraggableTileGrid
      tiles={tiles}
      renderTile={(tile, moveActions) => (
        <EditableTile
          name={tileTypeLabel(tile.type)}
          shape={tile.shape}
          editing={editing}
          moveActions={moveActions}
          onRemove={() => removeTile(data, tile.id)}
          onOptions={() => onOptions(tile.id)}
        >
          <TileContent
            tile={tile}
            history={history}
            today={today}
            onOptions={() => onOptions(tile.id)}
          />
        </EditableTile>
      )}
      lastTile={<AddTile onPress={onAdd} />}
      onLift={() => {
        haptics.tick();
        onEdit();
      }}
      onReorder={(ids) => reorderTiles(data, ids)}
    />
  );
}
