import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Circle, Line as Rule, useFont, vec } from '@shopify/react-native-skia';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAnimatedReaction } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { CartesianChart, Line, useChartPressState } from 'victory-native';

import { formatDecimal } from '@/lib/units';

import { Text } from './Text';
import { colors, dotSizes, layout, spacing, textVariants } from './theme';

const LINE_WIDTH = 2;
const MARKER_RADIUS = dotSizes.md / 2;
/** Room for the marker at the edges of the plot. */
const PLOT_PADDING = MARKER_RADIUS + LINE_WIDTH;
const Y_TICKS = 4;
const Y_KEYS: 'value'[] = ['value'];

type ChartPoint = { time: number; value: number };

type TimeChartProps = {
  /** Oldest first; `time` in UTC ms. */
  points: readonly ChartPoint[];
  /** A stored value as a number in the unit of the axis. */
  toAxis: (value: number) => number;
  formatValue: (value: number) => string;
  formatTime: (time: number) => string;
  /** Shown in place of the chart when there are no points. */
  emptyText: string;
};

/**
 * A line over time. Its latest point is spelled out above the plot; touch and hold, then drag,
 * to read any other.
 */
export function TimeChart({ points, toAxis, formatValue, formatTime, emptyText }: TimeChartProps) {
  // Skia draws its own text and cannot see the fonts embedded for React Native.
  const font = useFont(Inter_400Regular, textVariants.label.fontSize);
  const { state } = useChartPressState({ x: 0, y: { value: 0 } });
  const [pressed, setPressed] = useState<number | null>(null);
  useAnimatedReaction(
    () => (state.isActive.get() ? state.matchedIndex.get() : null),
    (index, previous) => {
      if (index !== previous) {
        scheduleOnRN(setPressed, index);
      }
    },
  );

  const plotted = points.map(({ time, value }) => ({ time, value: toAxis(value) }));
  const lastIndex = points.length - 1;
  // A press can outlive the points it was made on.
  const shown = pressed === null ? lastIndex : Math.min(Math.max(pressed, 0), lastIndex);
  const point = points[shown];
  const first = points[0];
  const last = points[lastIndex];
  if (point === undefined || first === undefined || last === undefined) {
    return (
      <View style={[styles.plot, styles.empty]}>
        <Text variant="caption" tone="secondary">
          {emptyText}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View accessible>
        <Text variant="title">{formatValue(point.value)}</Text>
        <Text variant="caption" tone="secondary">
          {formatTime(point.time)}
        </Text>
      </View>
      <View style={styles.plot}>
        <CartesianChart
          data={plotted}
          xKey="time"
          yKeys={Y_KEYS}
          domainPadding={PLOT_PADDING}
          chartPressState={state}
          xAxis={{ tickCount: 0, lineWidth: 0 }}
          yAxis={[
            {
              font,
              tickCount: Y_TICKS,
              axisSide: 'right',
              labelColor: colors.textTertiary,
              labelOffset: spacing.sm,
              lineColor: colors.border,
              lineWidth: layout.hairline,
              formatYLabel: (value) => formatDecimal(value, 2),
            },
          ]}
          frame={{ lineWidth: 0 }}
        >
          {({ points: { value: line }, chartBounds }) => {
            const marker = line[shown];
            return (
              <>
                <Line
                  points={line}
                  color={colors.textPrimary}
                  strokeWidth={LINE_WIDTH}
                  strokeCap="round"
                  strokeJoin="round"
                />
                {marker !== undefined && typeof marker.y === 'number' ? (
                  <>
                    {pressed !== null ? (
                      <Rule
                        p1={vec(marker.x, chartBounds.top)}
                        p2={vec(marker.x, chartBounds.bottom)}
                        color={colors.textTertiary}
                        strokeWidth={layout.hairline}
                      />
                    ) : null}
                    <Circle
                      cx={marker.x}
                      cy={marker.y}
                      r={MARKER_RADIUS + LINE_WIDTH}
                      color={colors.surface}
                    />
                    <Circle
                      cx={marker.x}
                      cy={marker.y}
                      r={MARKER_RADIUS}
                      color={colors.textPrimary}
                    />
                  </>
                ) : null}
              </>
            );
          }}
        </CartesianChart>
      </View>
      {lastIndex > 0 ? (
        <View style={styles.times} importantForAccessibility="no-hide-descendants">
          <Text variant="label" tone="tertiary">
            {formatTime(first.time)}
          </Text>
          <Text variant="label" tone="tertiary">
            {formatTime(last.time)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.sm,
  },
  plot: {
    height: layout.chartHeight,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
