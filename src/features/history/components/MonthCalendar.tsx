import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { monthText, WEEKDAY_NAMES } from '@/i18n/dates';
import type { Month } from '@/lib/calendar';
import { IconButton, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { MONTH_GRID_HEIGHT, MonthGrid, type CalendarDays } from './MonthGrid';

type MonthCalendarProps = CalendarDays & {
  /** The months to page through, both included. */
  firstMonth: Month;
  lastMonth: Month;
  /** The month to open on. */
  initialMonth: Month;
};

/** A calendar that shows one month at a time; swipe or tap the arrows for another. */
export function MonthCalendar({
  firstMonth,
  lastMonth,
  initialMonth,
  ...days
}: MonthCalendarProps) {
  const pager = useRef<FlatList<Month>>(null);
  const [width, setWidth] = useState(0);
  const [chosen, setChosen] = useState(initialMonth);
  const month = Math.min(Math.max(chosen, firstMonth), lastMonth);
  const months = Array.from({ length: lastMonth - firstMonth + 1 }, (_, i) => firstMonth + i);

  const goTo = (next: Month) => {
    setChosen(next);
    pager.current?.scrollToIndex({ index: next - firstMonth });
  };

  return (
    <View>
      <View style={styles.header}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={t('history.previousMonth')}
          onPress={() => goTo(month - 1)}
          disabled={month === firstMonth}
        />
        <Text variant="headline" accessibilityLiveRegion="polite">
          {monthText(month)}
        </Text>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel={t('history.nextMonth')}
          onPress={() => goTo(month + 1)}
          disabled={month === lastMonth}
        />
      </View>
      <View style={styles.weekdays} importantForAccessibility="no-hide-descendants">
        {WEEKDAY_NAMES.map((name) => (
          <Text key={name} variant="label" tone="tertiary" style={styles.weekday}>
            {name}
          </Text>
        ))}
      </View>
      <View style={styles.pager} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <FlatList
            // Pages are found by their index, which another first month shifts.
            key={`${firstMonth}:${width}`}
            ref={pager}
            data={months}
            keyExtractor={String}
            renderItem={({ item }) => <MonthGrid month={item} width={width} {...days} />}
            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            initialScrollIndex={month - firstMonth}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={({ nativeEvent }) =>
              setChosen(firstMonth + Math.round(nativeEvent.contentOffset.x / width))
            }
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekdays: {
    flexDirection: 'row',
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  pager: {
    height: MONTH_GRID_HEIGHT,
  },
});
