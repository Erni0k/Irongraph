import { useRouter } from 'expo-router';
import { ChevronDown } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { volumeText } from '@/features/sets/format';
import { t, tCount } from '@/i18n';
import type { WeightUnit } from '@/lib/units';
import type { WorkoutTotals } from '@/lib/workoutStats';
import { Button, IconButton, Text } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { ElapsedTime } from './ElapsedTime';

type WorkoutHeaderProps = {
  name: string;
  startedAt: number;
  totals: WorkoutTotals;
  unit: WeightUnit;
  onFinish: () => void;
};

/** Stays above the scrolling sets: name, running time, volume and sets so far, Finish. */
export function WorkoutHeader({ name, startedAt, totals, unit, onFinish }: WorkoutHeaderProps) {
  const router = useRouter();
  const soFar = [volumeText(totals.volumeKg, unit), tCount('set.count', totals.workingSets)].join(
    ` ${t('common.separator')} `,
  );
  return (
    <View style={styles.header}>
      <IconButton
        icon={ChevronDown}
        accessibilityLabel={t('workout.minimize')}
        onPress={router.back}
      />
      <View style={styles.details}>
        <Text variant="headline" accessibilityRole="header" numberOfLines={1}>
          {name}
        </Text>
        <View style={styles.stats}>
          <ElapsedTime startedAt={startedAt} />
          <Text variant="caption" tone="secondary" numberOfLines={1} style={styles.soFar}>
            {soFar}
          </Text>
        </View>
      </View>
      <Button label={t('workout.finish')} variant="solid" onPress={onFinish} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
  },
  details: {
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  soFar: {
    flexShrink: 1,
  },
});
