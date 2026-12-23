import { Canvas, Group, Line, Path, vec } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { radarDirection, radarShape, type Point } from '@/lib/radar';

import { Text } from './Text';
import { colors, dotSizes, layout, radii, spacing, textVariants } from './theme';

const RADIUS = 88;
const LINE_WIDTH = 2;
/** Leaves room for the outline at the corners. */
const CENTER = RADIUS + LINE_WIDTH;
const RINGS = [1 / 3, 2 / 3, 1];
const VALUE_COLOR = colors.textPrimary;
const BASELINE_COLOR = colors.textTertiary;
const VALUE_FILL_OPACITY = 0.2;
const BASELINE_FILL_OPACITY = 0.35;

const LABEL_WIDTH = 72;
const LABEL_HEIGHT = textVariants.label.lineHeight + textVariants.callout.lineHeight;
/** Directions this close to straight up or down have their label centered. */
const VERTICAL_TOLERANCE = 0.01;

const closedPath = (corners: readonly Point[]) =>
  `M${corners.map(({ x, y }) => `${x} ${y}`).join('L')}Z`;

export type RadarAxis = {
  label: string;
  value: number;
  /** The value to compare with, drawn dimmed behind. */
  baseline: number;
};

type RadarChartProps = {
  /** Clockwise from the top. */
  axes: readonly RadarAxis[];
  /** What the bright and the dimmed shape stand for, e.g. two months. */
  valueLabel: string;
  baselineLabel: string;
  formatValue: (value: number) => string;
};

/** One value per axis as a bright shape, in front of a dimmed shape to compare it with. */
export function RadarChart({ axes, valueLabel, baselineLabel, formatValue }: RadarChartProps) {
  const values = axes.map((axis) => axis.value);
  const baselines = axes.map((axis) => axis.baseline);
  const max = Math.max(...values, ...baselines);
  const shape = closedPath(radarShape(values, max, RADIUS));
  const baselineShape = closedPath(radarShape(baselines, max, RADIUS));
  const everyAxis = axes.map(() => 1);

  return (
    <View>
      <View style={styles.chart}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Group transform={[{ translateX: CENTER }, { translateY: CENTER }]}>
            {RINGS.map((ring) => (
              <Path
                key={ring}
                path={closedPath(radarShape(everyAxis, 1, RADIUS * ring))}
                style="stroke"
                strokeWidth={layout.hairline}
                color={colors.borderStrong}
              />
            ))}
            {radarShape(everyAxis, 1, RADIUS).map(({ x, y }, index) => (
              <Line
                key={index}
                p1={vec(0, 0)}
                p2={vec(x, y)}
                strokeWidth={layout.hairline}
                color={colors.borderStrong}
              />
            ))}
            <Shape
              path={baselineShape}
              color={BASELINE_COLOR}
              fillOpacity={BASELINE_FILL_OPACITY}
            />
            <Shape path={shape} color={VALUE_COLOR} fillOpacity={VALUE_FILL_OPACITY} />
          </Group>
        </Canvas>
        {axes.map(({ label, value, baseline }, index) => (
          <View
            key={label}
            accessible
            accessibilityLabel={`${label}, ${valueLabel} ${formatValue(value)}, ${baselineLabel} ${formatValue(baseline)}`}
            style={[styles.label, labelPlace(radarDirection(index, axes.length))]}
          >
            <Text variant="label" tone="secondary">
              {label}
            </Text>
            <Text variant="callout">{formatValue(value)}</Text>
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <LegendItem label={valueLabel} color={VALUE_COLOR} />
        <LegendItem label={baselineLabel} color={BASELINE_COLOR} />
      </View>
    </View>
  );
}

type ShapeProps = { path: string; color: string; fillOpacity: number };

function Shape({ path, color, fillOpacity }: ShapeProps) {
  return (
    <>
      <Path path={path} color={color} opacity={fillOpacity} />
      <Path path={path} style="stroke" strokeWidth={LINE_WIDTH} strokeJoin="round" color={color} />
    </>
  );
}

function LegendItem({ label, color }: { label: string; color: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
    </View>
  );
}

/** Puts a label just past the end of its axis, growing away from the chart. */
function labelPlace({ x, y }: Point) {
  const side = Math.abs(x) < VERTICAL_TOLERANCE ? 0 : Math.sign(x);
  const distance = RADIUS + spacing.sm;
  return {
    left: CENTER + x * distance + ((side - 1) * LABEL_WIDTH) / 2,
    top: CENTER + y * distance + ((y - 1) * LABEL_HEIGHT) / 2,
    alignItems: side === 0 ? 'center' : side > 0 ? 'flex-start' : 'flex-end',
  } as const;
}

const styles = StyleSheet.create({
  chart: {
    alignSelf: 'center',
    marginVertical: LABEL_HEIGHT + spacing.sm,
    width: 2 * CENTER,
    height: 2 * CENTER,
  },
  label: {
    position: 'absolute',
    width: LABEL_WIDTH,
    height: LABEL_HEIGHT,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendDot: {
    width: dotSizes.md,
    height: dotSizes.md,
    borderRadius: radii.pill,
  },
});
