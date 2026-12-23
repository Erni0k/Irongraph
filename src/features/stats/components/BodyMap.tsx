import { Canvas, Group, Path } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { tCount } from '@/i18n';
import { BODY_MAP } from '@/lib/bodyMap';
import { MUSCLES } from '@/lib/exerciseCatalog';
import { heatOf, mostSets, type MuscleSets } from '@/lib/muscleStats';
import { Text } from '@/ui';
import { colors, layout, radii, spacing } from '@/ui/theme';

import { muscleSetsText, setsNumber } from '../format';

const SCALE = layout.bodyMapHeight / BODY_MAP.height;
const ALL_MUSCLES = MUSCLES.map((muscle) => BODY_MAP.muscles[muscle]).join('');

/** Every muscle has the idle color, under the heat color in the strength of its sets. */
const IDLE_COLOR = colors.muscleIdle;
const HEAT_COLOR = colors.solid;

type BodyMapProps = {
  sets: MuscleSets;
};

/** The body from the front and the back; the more sets a muscle got, the brighter it is. */
export function BodyMap({ sets }: BodyMapProps) {
  const most = mostSets(sets);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={muscleSetsText(sets)}>
      <Canvas style={styles.canvas}>
        <Group transform={[{ scale: SCALE }]}>
          <Path path={BODY_MAP.rest} color={colors.bodyOutline} />
          <Path path={ALL_MUSCLES} color={IDLE_COLOR} />
          {MUSCLES.filter((muscle) => sets[muscle] > 0).map((muscle) => (
            <Path
              key={muscle}
              path={BODY_MAP.muscles[muscle]}
              color={HEAT_COLOR}
              opacity={heatOf(sets[muscle], most)}
            />
          ))}
        </Group>
      </Canvas>
    </View>
  );
}

/** Points on the scale of the body map, from no sets to the most. */
const LEGEND_STEPS = [0, 0.25, 0.5, 0.75, 1];

/** What the brightness of a body map with the same `sets` means. */
export function BodyMapLegend({ sets }: BodyMapProps) {
  return (
    <View style={styles.legend} importantForAccessibility="no-hide-descendants">
      <Text variant="caption" tone="secondary">
        {setsNumber(0)}
      </Text>
      {LEGEND_STEPS.map((step) => (
        <View key={step} style={styles.swatch}>
          <View style={[styles.swatchHeat, { opacity: heatOf(step, 1) }]} />
        </View>
      ))}
      <Text variant="caption" tone="secondary">
        {tCount('set.count', mostSets(sets))}
      </Text>
    </View>
  );
}

const SWATCH_SIZE = 14;

const styles = StyleSheet.create({
  canvas: {
    alignSelf: 'center',
    width: BODY_MAP.width * SCALE,
    height: layout.bodyMapHeight,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  swatch: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: radii.pill,
    overflow: 'hidden',
    backgroundColor: IDLE_COLOR,
  },
  swatchHeat: {
    flex: 1,
    backgroundColor: HEAT_COLOR,
  },
});
