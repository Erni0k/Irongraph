import { StyleSheet, View } from 'react-native';

import { muscleLabel } from '@/i18n/labels';
import type { Muscle } from '@/lib/exerciseCatalog';
import { Text, UprightBars } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { setsNumber } from '../format';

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
      <UprightBars
        values={values}
        max={max}
        highlighted={highlighted}
        width={width}
        height={layout.muscleBarsHeight}
      />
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
});
