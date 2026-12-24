import { Linking, StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { Button, Card, Text, ValueRow } from '@/ui';
import { spacing } from '@/ui/theme';

import { addAnimationsFromFile, useAnimationsState } from '../animations';
import { DownloadAnimationsButton } from './DownloadAnimationsButton';

const OWNER_URL = 'https://gymvisual.com/';

/** Adding the exercise animations, which do not come with the app, and whose they are. */
export function AnimationsCard() {
  const { added, progress } = useAnimationsState();
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('animations.title')}</Text>
      <Text variant="caption" tone="tertiary">
        {t(added ? 'animations.addedHint' : 'animations.hint')}
      </Text>
      <ValueRow
        label={t('animations.owner')}
        value={t('animations.credit')}
        onPress={() => void Linking.openURL(OWNER_URL)}
      />
      <DownloadAnimationsButton />
      <Button
        label={t('animations.addFromFile')}
        variant="plain"
        disabled={progress !== null}
        onPress={() => void addAnimationsFromFile()}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
});
