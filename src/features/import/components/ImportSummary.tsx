import { useRouter } from 'expo-router';

import type { ImportResult } from '@/db/importWorkouts';
import { t, type TranslationKey } from '@/i18n';
import { Button, Card, Screen, ValueRow } from '@/ui';

import { PlansNote } from './PlansNote';

type ImportSummaryProps = { result: ImportResult; skippedRows: number };

/** What the import added and what it left out. */
export function ImportSummary({ result, skippedRows }: ImportSummaryProps) {
  const router = useRouter();
  const rows: [TranslationKey, number][] = [
    ['import.resultWorkouts', result.workouts],
    ['import.resultSets', result.sets],
    ['import.resultExercises', result.newExercises],
    ['import.resultDuplicates', result.duplicates],
    // Every row of the file is one set.
    ['import.resultSkippedRows', skippedRows + result.skippedSets],
  ];
  return (
    <Screen title={t('import.doneTitle')}>
      <Card>
        {rows.map(([label, count]) => (
          <ValueRow key={label} label={t(label)} value={String(count)} />
        ))}
      </Card>
      <PlansNote />
      <Button
        label={t('import.openHistory')}
        variant="solid"
        onPress={() => router.dismissTo('/history')}
      />
      <Button label={t('common.done')} variant="plain" onPress={() => router.back()} />
    </Screen>
  );
}
