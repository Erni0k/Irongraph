import { Redirect } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { data } from '@/db/client';
import { ExercisePicker } from '@/features/exercises/ExercisePicker';
import { useExerciseMap } from '@/features/exercises/useExercises';
import { RecordBanner, type RecordNotice } from '@/features/records/components/RecordBanner';
import { ExerciseReorderList } from '@/features/sets/ExerciseReorderList';
import { supersetActions } from '@/features/sets/supersetActions';
import { useSettings } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { moveExercise } from '@/lib/exerciseOrder';
import { activeSetId } from '@/lib/setOrder';
import { addExercises } from '@/lib/workoutContent';
import { workoutTotals } from '@/lib/workoutStats';
import { BackButton, Button, Screen, ScreenFrame, Text, TextField } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { NotificationsOffNotice } from './components/NotificationsOffNotice';
import { RestTimerBar } from './components/RestTimerBar';
import { WorkoutExerciseCard } from './components/WorkoutExerciseCard';
import { WorkoutHeader } from './components/WorkoutHeader';
import type { ActiveWorkout } from './createWorkoutStore';
import { useEndWorkout } from './useEndWorkout';
import { useWorkoutState, workoutActions } from './workoutStore';

/** The live workout. Leaving it keeps it running; only Finish and Discard end it. */
export function WorkoutScreen() {
  const workout = useWorkoutState((state) => state.workout);
  const [openedWithout] = useState(workout === null);
  if (openedWithout) {
    // Through an old link: Android restores the app with the one that once started it, which
    // is also why `+native-intent` prefers the latest link.
    return <Redirect href="/" />;
  }
  // Empty for the moment it takes to leave after the workout ended.
  return workout === null ? (
    <Screen title="" leading={<BackButton />} />
  ) : (
    <LiveWorkout workout={workout} />
  );
}

function LiveWorkout({ workout }: { workout: ActiveWorkout }) {
  const insets = useSafeAreaInsets();
  const settings = useSettings();
  const exercises = useExerciseMap();
  const { finish, discard } = useEndWorkout();
  const [picking, setPicking] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [records, setRecords] = useState<RecordNotice | null>(null);
  const dismissRecords = useCallback(() => setRecords(null), []);

  // Exercises are never missing: workouts reference them with ON DELETE RESTRICT and the
  // lookup includes archived ones. Leaving out the impossible case only narrows the type.
  const entries = workout.exercises.flatMap((entry, index) => {
    const exercise = exercises.get(entry.exerciseId);
    return exercise === undefined ? [] : [{ entry, exercise, index }];
  });
  const totals = workoutTotals(
    entries.map(({ entry, exercise }) => ({ type: exercise.type, sets: entry.sets })),
  );
  const active = activeSetId(workout.exercises);

  return (
    <ScreenFrame>
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.body, { marginBottom: insets.bottom }]}
      >
        <WorkoutHeader
          name={workout.name}
          startedAt={workout.startedAt}
          totals={totals}
          unit={settings.weightUnit}
          onFinish={finish}
        />
        <View style={styles.sets}>
          {records !== null ? (
            <RecordBanner
              key={records.setId}
              notice={records}
              unit={settings.weightUnit}
              onDismiss={dismissRecords}
            />
          ) : null}
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <NotificationsOffNotice />
            {entries.length === 0 ? (
              <>
                <Text variant="headline">{t('workout.emptyTitle')}</Text>
                <Text variant="caption" tone="secondary">
                  {t('workout.emptyMessage')}
                </Text>
              </>
            ) : null}
            {reordering ? (
              <>
                <ExerciseReorderList
                  entries={workout.exercises}
                  keyOf={(entry) => entry.id}
                  exercises={exercises}
                  onMove={(from, to) =>
                    workoutActions.edit((content) => moveExercise(content, from, to))
                  }
                />
                <Button
                  label={t('common.done')}
                  variant="solid"
                  onPress={() => setReordering(false)}
                />
              </>
            ) : (
              <>
                {entries.map(({ entry, exercise, index }) => (
                  <WorkoutExerciseCard
                    key={entry.id}
                    entry={entry}
                    exercise={exercise}
                    settings={settings}
                    activeSetId={entry.sets.some((set) => set.id === active) ? active : null}
                    supersetActions={supersetActions(workout.exercises, index, workoutActions.edit)}
                    onReorder={() => setReordering(true)}
                    onRecords={setRecords}
                  />
                ))}
                <Button
                  label={t('exerciseList.add')}
                  icon={Plus}
                  onPress={() => setPicking(true)}
                />
                <TextField
                  value={workout.note ?? ''}
                  onChangeText={workoutActions.setNote}
                  placeholder={t('workout.notePlaceholder')}
                  accessibilityLabel={t('workout.note')}
                  multiline
                />
                <Button
                  label={t('workout.discard')}
                  icon={Trash2}
                  variant="plain"
                  onPress={discard}
                />
              </>
            )}
          </ScrollView>
        </View>
        <RestTimerBar />
      </KeyboardAvoidingView>
      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onConfirm={(exerciseIds) => {
          setPicking(false);
          workoutActions.edit((content) => addExercises(content, exerciseIds, data.newId));
        }}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  sets: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
});
