import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import type { HevyFile } from '@/lib/hevyExport';
import { BackButton, Button, Card, Screen, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { pickHevyFile } from '../pickHevyFile';
import { PlansNote } from './PlansNote';

const STEPS = ['import.guideOpen', 'import.guideExport', 'import.guideSave'] as const;

type ImportGuideProps = { onRead: (file: HevyFile) => void };

/** How to get the file out of Hevy, and a button to choose it. */
export function ImportGuide({ onRead }: ImportGuideProps) {
  const [reading, setReading] = useState(false);

  const chooseFile = async () => {
    setReading(true);
    const file = await pickHevyFile();
    setReading(false);
    if (file !== null) {
      onRead(file);
    }
  };

  return (
    <Screen title={t('import.title')} titleLines={2} leading={<BackButton />}>
      <Card style={styles.card}>
        <Text variant="headline">{t('import.guideTitle')}</Text>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text variant="body" tone="tertiary" style={styles.stepNumber}>
              {index + 1}
            </Text>
            <Text variant="body" tone="secondary" style={styles.stepText}>
              {t(step)}
            </Text>
          </View>
        ))}
      </Card>
      <PlansNote />
      <Button
        label={t(reading ? 'import.reading' : 'import.chooseFile')}
        variant="solid"
        disabled={reading}
        onPress={() => void chooseFile()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  // Equally wide digits, so the texts line up.
  stepNumber: {
    fontVariant: ['tabular-nums'],
  },
  stepText: {
    flex: 1,
  },
});
