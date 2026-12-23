import {
  CalendarDays,
  ChartColumn,
  CircleGauge,
  Dumbbell,
  Scale,
  Trophy,
  type LucideIcon,
} from 'lucide-react-native';

import { t } from '@/i18n';
import type { TileType } from '@/lib/dashboardTiles';
import { ActionSheet } from '@/ui';

import { tileTypeLabel } from '../format';

const TILE_ICONS: Record<TileType, LucideIcon> = {
  last_workout: Dumbbell,
  body_weight: Scale,
  dot_calendar: CalendarDays,
  volume_7d: ChartColumn,
  workouts_week: CircleGauge,
  exercise_metric: Trophy,
};

type AddTileSheetProps = {
  visible: boolean;
  types: readonly TileType[];
  onAdd: (type: TileType) => void;
  onClose: () => void;
};

/** The types of tiles to add. */
export function AddTileSheet({ visible, types, onAdd, onClose }: AddTileSheetProps) {
  return (
    <ActionSheet
      visible={visible}
      title={t('dashboard.addTile')}
      actions={types.map((type) => ({
        key: type,
        label: tileTypeLabel(type),
        icon: TILE_ICONS[type],
        onPress: () => onAdd(type),
      }))}
      onClose={onClose}
    />
  );
}
