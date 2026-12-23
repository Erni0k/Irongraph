import { Canvas, Path } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { muscleLabel } from '@/i18n/labels';
import type { Muscle } from '@/lib/exerciseCatalog';
import { Text } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

import { setsNumber } from '../format';

const MAX_BAR_WIDTH = 24;
/** The part of its slot a bar fills when there are too many for the widest ones. */
const BAR_SHARE = 0.7;
const HEIGHT = layout.muscleBarsHeight;

/** Upright bars in equal slots; the slot of a zero stays empty. */
function barsPath(values: readonly number[], max: number, width: number): string {
  const slot = width / values.length;
  const barWidth = Math.min(slot * BAR_SHARE, MAX_BAR_WIDTH);
  return values
    .map((value, index) => {
      if (value === 0) {
        return '';
      }
      const height = (value / max) * HEIGHT;
      const left = (index + 0.5) * slot - barWidth / 2;
      return `M${left} ${HEIGHT}v${-height}h${barWidth}v${height}z`;
    })
    .join('');
}

type MuscleBarsProps = {
  muscle: Muscle;
  /** Sets in each week or month. */
  values: readonly number[];
  /** What the tallest bar stands for, shared by all muscles so they can be compared. */
  max: number;
  /** The number on the right. */
  sets: number;
  /** Dims every bar but this one. */
  highlighted: number | null;
  width: number;
};

/** One muscle of the sets chart: its name, its sets and a bar for each week or month. */
export function MuscleBars({ muscle, values, max, sets, highlighted, width }: MuscleBarsProps) {
  return (
    <View style={styles.root}>
      <View style={styles.labels} accessible>
        <Text variant="caption" tone="secondary">
          {muscleLabel(muscle)}
        </Text>
        <Text variant="callout">{setsNumber(sets)}</Text>
      </View>
      <Canvas style={styles.bars}>
        <Path
          path={barsPath(values, max, width)}
          color={colors.solid}
          opacity={highlighted === null ? 1 : opacities.muted}
        />
        {highlighted !== null ? (
          <Path
            path={barsPath(
              values.map((value, index) => (index === highlighted ? value : 0)),
              max,
              width,
            )}
            color={colors.solid}
          />
        ) : null}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  labels: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  bars: {
    height: HEIGHT,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.borderStrong,
  },
});
