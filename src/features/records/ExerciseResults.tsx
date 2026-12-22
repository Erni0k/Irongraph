import { ChartColumn } from 'lucide-react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { useSettings } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { exerciseStats } from '@/lib/exerciseStats';
import { fieldContext } from '@/lib/setFields';
import { PlaceholderCard } from '@/ui';

import { ExerciseRecordsCard } from './components/ExerciseRecordsCard';
import { LatestSessions } from './components/LatestSessions';
import { ProgressCard } from './components/ProgressCard';
import { RepRecordsCard } from './components/RepRecordsCard';
import { useExerciseHistory } from './useRecords';

/**
 * How an exercise has been going (SPEC §9): records, a chart, rep records and the latest
 * workouts. Exercises measured by time or distance have no records, only the workouts.
 */
export function ExerciseResults({ exercise }: { exercise: Exercise }) {
  const { weightUnit, e1rmFormula } = useSettings();
  const history = useExerciseHistory(exercise.id);
  if (history.length === 0) {
    return (
      <PlaceholderCard
        icon={ChartColumn}
        title={t('exercise.statsTitle')}
        message={t('exercise.statsMessage')}
      />
    );
  }

  const { sessions, records, repRecords } = exerciseStats(history, exercise.type, e1rmFormula);
  const context = fieldContext(exercise.type, weightUnit);
  return (
    <>
      {sessions.length > 0 ? (
        <>
          <ExerciseRecordsCard records={records} context={context} />
          <ProgressCard sessions={sessions} context={context} />
          <RepRecordsCard records={repRecords} context={context} />
        </>
      ) : null}
      <LatestSessions exercise={exercise} history={history} unit={weightUnit} />
    </>
  );
}
