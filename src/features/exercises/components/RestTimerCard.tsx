import { StyleSheet } from 'react-native';

import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import { stepRestSeconds } from '@/lib/rest';
import { Button, Card, Stepper, Text } from '@/ui';
import { spacing } from '@/ui/theme';

type RestTimerCardProps = {
  /** The exercise's own rest; null follows the default from settings. */
  restSeconds: number | null;
  onChange: (restSeconds: number | null) => void;
};

/** Stepper for the exercise's default rest, with a way back to the settings default. */
export function RestTimerCard({ restSeconds, onChange }: RestTimerCardProps) {
  const [defaultRest] = useSetting('defaultRestSeconds');
  const current = restSeconds ?? defaultRest;

  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('exercise.rest')}</Text>
      <Stepper
        value={formatElapsed(current)}
        caption={
          restSeconds === null
            ? t('exercise.restDefault', { time: formatElapsed(defaultRest) })
            : undefined
        }
        decreaseLabel={t('common.decreaseRest')}
        increaseLabel={t('common.increaseRest')}
        onStep={(direction) => onChange(stepRestSeconds(current, direction))}
      />
      {restSeconds !== null ? (
        <Button
          label={t('exercise.restUseDefault')}
          variant="plain"
          onPress={() => onChange(null)}
        />
      ) : null}
      <Text variant="caption" tone="tertiary">
        {t('exercise.restHint')}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
