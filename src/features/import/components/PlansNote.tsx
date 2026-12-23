import { StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { Card, Text } from '@/ui';
import { spacing } from '@/ui/theme';

/** Says that plans do not come along, and how to rebuild them. */
export function PlansNote() {
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('import.plansTitle')}</Text>
      <Text variant="body" tone="secondary">
        {t('import.plansNote')}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
});
