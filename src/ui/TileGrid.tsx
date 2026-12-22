import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { layout } from './theme';

type TileGridProps = {
  /** Renders the tiles once the grid knows its width. */
  children: (gridWidth: number) => ReactNode;
};

/** Lays out tiles in rows that wrap, and measures the width they share. */
export function TileGrid({ children }: TileGridProps) {
  const [gridWidth, setGridWidth] = useState(0);
  return (
    <View style={styles.grid} onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}>
      {gridWidth > 0 ? children(gridWidth) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: layout.gridGap,
  },
});
