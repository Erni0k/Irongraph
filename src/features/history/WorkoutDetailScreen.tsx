import { useLocalSearchParams, useRouter } from 'expo-router';
import { ClipboardList, Pencil, Trash2 } from 'lucide-react-native';
import { Alert } from 'react-native';

import { data } from '@/db/client';
import {
  deleteWorkout,
  saveWorkoutAsPlan,
  type FinishedWorkoutDetail,
} from '@/db/repositories/workouts';
import { ExerciseSetsCard } from '@/features/sets/ExerciseSetsCard';
import { loggedSetText } from '@/features/sets/format';
import { useSetting } from '@/features/settings/useSettings';
import { WorkoutResults } from '@/features/workout/components/WorkoutResults';
import { WorkoutNotFound } from '@/features/workout/components/WorkoutNotFound';
import { useFinishedWorkout } from '@/features/workout/useWorkoutReads';
import { t } from '@/i18n';
import { BackButton, Button, Card, IconButton, Screen, Text } from '@/ui';

import { dayAndTimesText } from './format';

/** A finished workout: results and sets, with edit, "Save as plan" and delete. */
export function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useFinishedWorkout(id);
  if (workout === null) {
    return <WorkoutNotFound />;
  }
  return <FinishedWorkoutView workout={workout} />;
}

function FinishedWorkoutView({ workout }: { workout: FinishedWorkoutDetail }) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');

  const saveAsPlan = () => {
    const plan = saveWorkoutAsPlan(data, workout.id, { name: workout.name });
    if (plan !== null) {
      router.push({ pathname: '/plan/edit/[id]', params: { id: plan.id } });
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      t('workoutDetail.deleteTitle'),
      t('workoutDetail.deleteMessage', { name: workout.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('workoutDetail.delete'),
          style: 'destructive',
          onPress: () => {
            deleteWorkout(data, workout.id);
            router.back();
          },
        },
      ],
    );

  return (
    <Screen
      title={workout.name}
      titleLines={3}
      leading={<BackButton />}
      actions={
        <IconButton
          icon={Pencil}
          accessibilityLabel={t('workoutDetail.edit')}
          onPress={() =>
            router.push({ pathname: '/workout/edit/[id]', params: { id: workout.id } })
          }
        />
      }
    >
      <Text variant="caption" tone="secondary">
        {dayAndTimesText(workout)}
      </Text>
      {workout.note !== null ? (
        <Card>
          <Text variant="body" tone="secondary">
            {workout.note}
          </Text>
        </Card>
      ) : null}
      <WorkoutResults workout={workout} unit={unit} />
      {workout.exercises.map(({ id, exercise, supersetGroup, note, sets }) => (
        <ExerciseSetsCard
          key={id}
          exercise={exercise}
          supersetGroup={supersetGroup}
          caption={note}
          sets={sets}
          setText={(set) => loggedSetText(set, exercise.type, unit)}
        />
      ))}
      <Button label={t('workoutDetail.saveAsPlan')} icon={ClipboardList} onPress={saveAsPlan} />
      <Button
        label={t('workoutDetail.delete')}
        icon={Trash2}
        variant="plain"
        onPress={confirmDelete}
      />
    </Screen>
  );
}
