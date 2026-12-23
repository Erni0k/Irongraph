import { dayOf, firstDayOf, monthOf, weekOf, type Day } from './calendar';
import {
  dailyVolumes,
  workoutsBetween,
  workoutsInLastWeek,
  workoutsInMonth,
  workoutsInWeek,
} from './workoutPeriods';

// A Monday.
const DAY = dayOf(new Date(2026, 0, 5).getTime());

const on = (...days: Day[]) => days.map((day) => ({ day }));

describe('periods', () => {
  it('include their first and last day', () => {
    const month = monthOf(DAY);
    const [first, last] = [firstDayOf(month), firstDayOf(month + 1) - 1];
    expect(workoutsInMonth(on(first - 1, first, last, last + 1), month)).toEqual(on(first, last));

    const days = on(DAY - 1, DAY, DAY + 6, DAY + 7);
    expect(workoutsInWeek(days, weekOf(DAY))).toEqual(on(DAY, DAY + 6));
    expect(workoutsBetween(days, DAY - 1, DAY)).toEqual(on(DAY - 1, DAY));
    expect(workoutsInLastWeek(days, DAY + 6)).toEqual(on(DAY, DAY + 6));
  });
});

describe('dailyVolumes', () => {
  it('adds up the volume of each of the last seven days', () => {
    const workouts = [
      { day: DAY + 7, volumeKg: 9000 },
      { day: DAY + 6, volumeKg: 100 },
      { day: DAY + 2, volumeKg: 20 },
      { day: DAY + 2, volumeKg: 30 },
      { day: DAY, volumeKg: 5 },
      { day: DAY - 1, volumeKg: 9000 },
    ];
    expect(dailyVolumes(workouts, DAY + 6)).toEqual([5, 0, 50, 0, 0, 0, 100]);
    expect(dailyVolumes([], DAY)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
