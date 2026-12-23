import { CalendarCheck } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { t, tCount } from '@/i18n';
import { dayText } from '@/i18n/dates';
import { joinDetails } from '@/i18n/labels';
import { dayOf } from '@/lib/calendar';
import type { HevyFile } from '@/lib/hevyExport';
import type { ImportedWorkout, ImportTarget } from '@/lib/workoutImport';
import { BackButton, Button, Card, EmptyState, Screen, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { useImportReview, type ExerciseReview } from '../useImportReview';
import { ImportNames } from './ImportNames';

type ImportReviewProps = {
  file: HevyFile;
  /** Gets the exercise for every name, once all are settled. */
  onImport: (targets: ReadonlyMap<string, ImportTarget>) => void;
};

/** What will be imported, and which exercise each name in the file becomes. */
export function ImportReview({ file, onImport }: ImportReviewProps) {
  const { pending, names } = useImportReview(file.workouts);
  if (pending.length === 0) {
    return (
      <Screen title={t('import.title')} titleLines={2} leading={<BackButton />}>
        <EmptyState
          icon={CalendarCheck}
          title={t('import.nothingNewTitle')}
          message={t('import.nothingNewMessage')}
        />
      </Screen>
    );
  }

  const targets = new Map(
    names.flatMap(({ name, match }) =>
      match.certainty === 'sure' ? [[name, match.exercise] as const] : [],
    ),
  );
  const undecided = names.filter(({ name }) => !targets.has(name));
  const matched = names.filter(({ name }) => targets.has(name));
  return (
    <Screen title={t('import.title')} titleLines={2} leading={<BackButton />}>
      <FileCard file={file} pending={pending} names={names} />
      <ImportNames undecided={undecided} matched={matched} />
      <Button
        label={
          undecided.length > 0
            ? tCount('import.undecided', undecided.length)
            : tCount('import.start', pending.length)
        }
        variant="solid"
        disabled={undecided.length > 0}
        onPress={() => onImport(targets)}
      />
    </Screen>
  );
}

type FileCardProps = {
  file: HevyFile;
  pending: readonly ImportedWorkout[];
  names: readonly ExerciseReview[];
};

/** "18 workouts · 376 sets", the days they span, and what is left out. */
function FileCard({ file, pending, names }: FileCardProps) {
  const setCount = names.reduce((count, name) => count + name.setCount, 0);
  const starts = pending.map(({ startedAt }) => startedAt);
  const duplicates = file.workouts.length - pending.length;
  return (
    <Card style={styles.card}>
      <Text variant="headline">
        {joinDetails([tCount('import.workouts', pending.length), tCount('set.count', setCount)])}
      </Text>
      <Text variant="caption" tone="secondary">
        {t('common.dateRange', {
          start: dayText(dayOf(Math.min(...starts))),
          end: dayText(dayOf(Math.max(...starts))),
        })}
      </Text>
      {duplicates > 0 ? (
        <Text variant="caption" tone="tertiary">
          {tCount('import.duplicates', duplicates)}
        </Text>
      ) : null}
      {file.skippedRows > 0 ? (
        <Text variant="caption" tone="tertiary">
          {tCount('import.skippedRows', file.skippedRows)}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
});
