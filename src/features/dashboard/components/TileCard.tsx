import { Text, TileFace, TimeAgo, type TileFaceContent } from '@/ui';

import { optionsRoom } from './TileOptionsButton';
import { TileSurface } from './TileSurface';

type TileCardProps = TileFaceContent & { onPress: () => void };

/** A tile about one value. */
export function TileCard({ onPress, ...face }: TileCardProps) {
  return (
    <TileSurface onPress={onPress}>
      <TileFace valueStyle={optionsRoom} {...face} />
    </TileSurface>
  );
}

type TileDetailProps = {
  children: string;
  /** For a whole sentence, e.g. what to do to fill the tile. */
  wrap?: boolean;
};

/** The small text of a tile. */
export function TileDetail({ children, wrap = false }: TileDetailProps) {
  return (
    <Text variant="caption" tone="secondary" numberOfLines={wrap ? 3 : 1}>
      {children}
    </Text>
  );
}

/** Like `TileDetail`, saying how long ago it was. */
export function TileTimeAgo({ time }: { time: number }) {
  return <TimeAgo time={time} variant="caption" tone="secondary" numberOfLines={1} />;
}
