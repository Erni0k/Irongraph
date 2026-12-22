import { useRouter } from 'expo-router';

import type { Exercise } from '@/db/repositories/exercises';
import type { ExerciseOccurrence } from '@/db/repositories/workouts';
import { t } from '@/i18n';
import type { WeightUnit } from '@/lib/units';
import { Button, Text } from '@/ui';

import { SessionCard } from './SessionCard';

/** The rest is one tap away, in a list that can hold years of them. */
const SHOWN = 3;

type LatestSessionsProps = {
  exercise: Exercise;
  /** Newest first. */
  history: readonly ExerciseOccurrence[];
  unit: WeightUnit;
};

export function LatestSessions({ exercise, history, unit }: LatestSessionsProps) {
  const router = useRouter();
  return (
    <>
      <Text variant="title">{t('exerciseHistory.title')}</Text>
      {history.slice(0, SHOWN).map((session) => (
        <SessionCard
          key={session.workoutExerciseId}
          session={session}
          type={exercise.type}
          unit={unit}
        />
      ))}
      {history.length > SHOWN ? (
        <Button
          label={t('exerciseHistory.showAll', { count: history.length })}
          onPress={() =>
            router.push({ pathname: '/exercise/history/[id]', params: { id: exercise.id } })
          }
        />
      ) : null}
    </>
  );
}
