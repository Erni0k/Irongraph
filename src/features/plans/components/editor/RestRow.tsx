import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import { stepRestSeconds } from '@/lib/rest';
import { Button, Stepper, Text } from '@/ui';
import { spacing } from '@/ui/theme';

type RestRowProps = {
  /** The plan's override; null falls back to `fallbackSeconds`. */
  restSeconds: number | null;
  /** The exercise's own rest, or the settings default. */
  fallbackSeconds: number;
  onChange: (restSeconds: number | null) => void;
};

/** Rest after each set of this exercise in the plan. */
export function RestRow({ restSeconds, fallbackSeconds, onChange }: RestRowProps) {
  const current = restSeconds ?? fallbackSeconds;
  return (
    <View style={styles.row}>
      <Text variant="callout" tone="secondary">
        {t('planEditor.rest')}
      </Text>
      <Stepper
        value={formatElapsed(current)}
        valueVariant="headline"
        caption={restSeconds === null ? t('planEditor.restDefault') : undefined}
        decreaseLabel={t('common.decreaseRest')}
        increaseLabel={t('common.increaseRest')}
        onStep={(direction) => onChange(stepRestSeconds(current, direction))}
      />
      {restSeconds !== null ? (
        <Button
          label={t('planEditor.restUseDefault')}
          variant="plain"
          onPress={() => onChange(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
  },
});
