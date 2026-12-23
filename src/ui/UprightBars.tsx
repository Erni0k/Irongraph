import { Canvas, Path } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { colors, layout, opacities } from './theme';

const MAX_BAR_WIDTH = 24;
/** The part of its slot a bar fills when there are too many for the widest ones. */
const BAR_SHARE = 0.7;

type UprightBarsProps = {
  values: readonly number[];
  /** What a bar of full height stands for. */
  max: number;
  /** Dims every bar but this one. */
  highlighted?: number | null;
  width: number;
  height: number;
};

/** Bars in equal slots; the slot of a zero stays empty. */
function barsPath(
  values: readonly number[],
  { max, width, height }: Pick<UprightBarsProps, 'max' | 'width' | 'height'>,
): string {
  const slot = width / values.length;
  const barWidth = Math.min(slot * BAR_SHARE, MAX_BAR_WIDTH);
  return values
    .map((value, index) => {
      if (value === 0) {
        return '';
      }
      const barHeight = (value / max) * height;
      const left = (index + 0.5) * slot - barWidth / 2;
      return `M${left} ${height}v${-barHeight}h${barWidth}v${barHeight}z`;
    })
    .join('');
}

/** A row of bars on a thin baseline, one for each value. */
export function UprightBars({ values, highlighted = null, ...scale }: UprightBarsProps) {
  const { width, height } = scale;
  return (
    <View style={[styles.baseline, { width }]}>
      <Canvas style={{ width, height }}>
        <Path
          path={barsPath(values, scale)}
          color={colors.solid}
          opacity={highlighted === null ? 1 : opacities.muted}
        />
        {highlighted !== null ? (
          <Path
            path={barsPath(
              values.map((value, index) => (index === highlighted ? value : 0)),
              scale,
            )}
            color={colors.solid}
          />
        ) : null}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  baseline: {
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.borderStrong,
  },
});
