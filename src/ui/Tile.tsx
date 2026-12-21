import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { tileFrame, type TileSize } from '@/lib/tileGrid';

import { Card } from './Card';
import { layout } from './theme';

type TileProps = {
  size: TileSize;
  /** Width of the grid the tile sits in, e.g. measured with `onLayout`. */
  gridWidth: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A dashboard card sized to its slot in the tile grid. */
export function Tile({ size, gridWidth, children, style }: TileProps) {
  const frame = tileFrame(size, gridWidth, layout.gridGap);
  return <Card style={[frame, style]}>{children}</Card>;
}
