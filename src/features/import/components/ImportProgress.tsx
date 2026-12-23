import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { Ring, Screen, Text } from '@/ui';
import { spacing } from '@/ui/theme';

const RING_SIZE = 128;

type ImportProgressProps = {
  /** From 0 to 1. */
  fraction: number;
};

export function ImportProgress({ fraction }: ImportProgressProps) {
  return (
    <Screen title={t('import.title')} titleLines={2}>
      <View style={styles.center} accessibilityRole="progressbar">
        <Ring
          progress={fraction}
          label={t('import.progress', { percent: Math.round(fraction * 100) })}
          size={RING_SIZE}
        />
        <Text variant="body" tone="secondary">
          {t('import.running')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
});
