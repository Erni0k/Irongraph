import { useRouter, useScrollToTop } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import type { WorkoutSummary } from '@/db/repositories/workouts';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { dayOf, monthOf, type Day } from '@/lib/calendar';
import {
  AfterFirstFrame,
  Card,
  EmptyState,
  LoadingState,
  Screen,
  ScreenFrame,
  ScreenHeader,
  useToday,
} from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { MonthCalendar } from './components/MonthCalendar';
import { WORKOUT_ROW_HEIGHT, WorkoutRow } from './components/WorkoutRow';
import { useHistory, type History } from './useHistory';

// Enough rows for a screen and a half on a tall phone; the rest mount while scrolling.
const INITIAL_ROWS = 10;

/** The month calendar and every finished workout below it (SPEC §8). */
export function HistoryScreen() {
  return (
    <AfterFirstFrame
      fallback={
        <Screen title={t('history.title')}>
          <LoadingState />
        </Screen>
      }
    >
      <HistoryContent />
    </AfterFirstFrame>
  );
}

function HistoryContent() {
  const history = useHistory();
  if (history.workouts.length === 0) {
    return (
      <Screen title={t('history.title')}>
        <EmptyState
          icon={CalendarDays}
          title={t('history.emptyTitle')}
          message={t('history.emptyMessage')}
        />
      </Screen>
    );
  }
  return <WorkoutList {...history} />;
}

function WorkoutList({ workouts, indexByDay }: History) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  const list = useRef<FlatList<WorkoutSummary>>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  // Back up to the calendar with a tap on the tab.
  useScrollToTop(list);

  const openWorkout = (id: string) => router.push({ pathname: '/workout/[id]', params: { id } });
  const scrollToDay = (day: Day) => {
    const index = indexByDay.get(day);
    if (index !== undefined) {
      list.current?.scrollToIndex({ index, viewOffset: spacing.sm });
    }
  };

  return (
    <ScreenFrame>
      <FlatList
        ref={list}
        data={workouts}
        keyExtractor={(workout) => workout.id}
        renderItem={({ item }) => <WorkoutRow workout={item} unit={unit} onPress={openWorkout} />}
        getItemLayout={(_, index) => ({
          length: WORKOUT_ROW_HEIGHT,
          offset: headerHeight + WORKOUT_ROW_HEIGHT * index,
          index,
        })}
        ListHeaderComponent={
          <View
            style={styles.header}
            onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
          >
            <ScreenHeader title={t('history.title')} />
            <TrainingCalendar
              newest={dayOf(workouts[0]!.startedAt)}
              oldest={dayOf(workouts.at(-1)!.startedAt)}
              trainingDays={indexByDay}
              onPressDay={scrollToDay}
            />
          </View>
        }
        initialNumToRender={INITIAL_ROWS}
        maxToRenderPerBatch={INITIAL_ROWS}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      />
    </ScreenFrame>
  );
}

type TrainingCalendarProps = {
  newest: Day;
  oldest: Day;
  trainingDays: ReadonlyMap<Day, number>;
  onPressDay: (day: Day) => void;
};

/** Every month from the first workout to now, with the training days glowing. */
function TrainingCalendar({ newest, oldest, trainingDays, onPressDay }: TrainingCalendarProps) {
  const today = useToday();
  return (
    <Card>
      <MonthCalendar
        firstMonth={monthOf(oldest)}
        // A workout can only be later than today if the phone's clock was changed.
        lastMonth={monthOf(Math.max(newest, today))}
        initialMonth={monthOf(today)}
        today={today}
        marked={trainingDays}
        isEnabled={(day) => trainingDays.has(day)}
        onPressDay={onPressDay}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
  },
  header: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
