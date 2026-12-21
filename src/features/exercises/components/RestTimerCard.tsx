import { Minus, Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import { stepRestSeconds } from '@/lib/rest';
import { Button, Card, IconButton, Text } from '@/ui';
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
  const step = (direction: 1 | -1) => onChange(stepRestSeconds(current, direction));

  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('exercise.rest')}</Text>
      <View style={styles.stepper}>
        <IconButton
          icon={Minus}
          accessibilityLabel={t('exercise.restDecrease')}
          onPress={() => step(-1)}
        />
        <View style={styles.value} accessibilityLiveRegion="polite">
          <Text variant="title">{formatElapsed(current)}</Text>
          {restSeconds === null ? (
            <Text variant="caption" tone="secondary">
              {t('exercise.restDefault', { time: formatElapsed(defaultRest) })}
            </Text>
          ) : null}
        </View>
        <IconButton
          icon={Plus}
          accessibilityLabel={t('exercise.restIncrease')}
          onPress={() => step(1)}
        />
      </View>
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
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  value: {
    flex: 1,
    alignItems: 'center',
  },
});
