import { t } from '@/i18n';
import type { TileType } from '@/lib/dashboardTiles';

export const tileTypeLabel = (type: TileType) => t(`tile.${type}`);
