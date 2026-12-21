import { Pressable, StyleSheet, View } from 'react-native';

import type { PlanSummary } from '@/db/repositories/plans';
import { Card, Text } from '@/ui';
import { layout, opacities, spacing } from '@/ui/theme';

import { exerciseCountText, lastDoneText } from '../format';

type PlanTileProps = {
  plan: PlanSummary;
  width: number;
  /** Current time for "Last done 3 days ago", UTC ms. */
  now: number;
  onPress: () => void;
};

export function PlanTile({ plan, width, now, onPress }: PlanTileProps) {
  const count = exerciseCountText(plan.exerciseCount);
  const lastDone = lastDoneText(plan.lastPerformedAt, now);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${plan.name}, ${count}, ${lastDone}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={[styles.card, { width, height: layout.planTileHeight }]}>
        <Text variant="headline" numberOfLines={2}>
          {plan.name}
        </Text>
        <View style={styles.meta}>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {count}
          </Text>
          <Text variant="caption" tone="tertiary" numberOfLines={1}>
            {lastDone}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: opacities.pressed,
  },
  card: {
    justifyContent: 'space-between',
  },
  meta: {
    gap: spacing.xxs,
  },
});
