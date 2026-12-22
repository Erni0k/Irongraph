import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { dayText } from '@/i18n/dates';
import { dayOf, monthOf } from '@/lib/calendar';
import { formatElapsed, workoutSeconds, type WorkoutTimes } from '@/lib/duration';
import { maskTimeInput } from '@/lib/timeOfDay';
import type { WorkoutDraft } from '@/lib/workoutDraft';
import { Card, Field, Sheet, Text, TextField, useToday, ValueRow } from '@/ui';
import { spacing } from '@/ui/theme';

import { MonthCalendar } from '../MonthCalendar';

const EARLIEST_MONTH = monthOf(dayOf(new Date(2000, 0, 1).getTime()));

type EditedTimes = Pick<WorkoutDraft, 'day' | 'startTime' | 'endTime'>;

type WorkoutTimesFieldsProps = {
  value: EditedTimes;
  /** The times the value stands for; null while one is not valid. */
  times: WorkoutTimes | null;
  onChange: (patch: Partial<EditedTimes>) => void;
};

/** The day, start and end of a finished workout, and how long that makes it. */
export function WorkoutTimesFields({ value, times, onChange }: WorkoutTimesFieldsProps) {
  const [picking, setPicking] = useState(false);
  const today = useToday();
  return (
    <View style={styles.fields}>
      <Card style={styles.date}>
        <ValueRow
          label={t('workoutEditor.date')}
          value={dayText(value.day)}
          onPress={() => setPicking(true)}
        />
      </Card>
      <View style={styles.times}>
        <TimeField
          label={t('workoutEditor.start')}
          value={value.startTime}
          onChange={(startTime) => onChange({ startTime })}
        />
        <TimeField
          label={t('workoutEditor.end')}
          value={value.endTime}
          onChange={(endTime) => onChange({ endTime })}
        />
      </View>
      {times !== null ? (
        <Text variant="caption" tone="secondary">
          {t('workoutEditor.duration', { time: formatElapsed(workoutSeconds(times)) })}
        </Text>
      ) : null}
      <Sheet visible={picking} title={t('workoutEditor.date')} onClose={() => setPicking(false)}>
        <MonthCalendar
          firstMonth={EARLIEST_MONTH}
          lastMonth={monthOf(today)}
          initialMonth={monthOf(value.day)}
          today={today}
          selected={value.day}
          isEnabled={(day) => day <= today}
          onPressDay={(day) => {
            onChange({ day });
            setPicking(false);
          }}
        />
      </Sheet>
    </View>
  );
}

type TimeFieldProps = {
  label: string;
  value: string;
  onChange: (text: string) => void;
};

function TimeField({ label, value, onChange }: TimeFieldProps) {
  return (
    <Field label={label} style={styles.time}>
      <TextField
        value={value}
        onChangeText={(text) => onChange(maskTimeInput(text))}
        placeholder={t('workoutEditor.timePlaceholder')}
        accessibilityLabel={label}
        // Digits only: the mask adds the colon.
        keyboardType="number-pad"
        selectTextOnFocus
        returnKeyType="done"
      />
    </Field>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: spacing.md,
  },
  date: {
    paddingVertical: spacing.xs,
  },
  times: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  time: {
    flex: 1,
  },
});
