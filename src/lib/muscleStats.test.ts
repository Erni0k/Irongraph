import { dayOf, firstDayOf, mondayOf, monthOf, weekOf, type Day } from './calendar';
import type { Muscle } from './exerciseCatalog';
import {
  heatOf,
  mostSets,
  muscleTimeline,
  setsPerMuscle,
  setsPerMuscleGroup,
  trainedMuscles,
  workoutsBetween,
  workoutsInMonth,
  workoutsInWeek,
  type MuscleTimeline,
  type MuscleWorkout,
} from './muscleStats';

type Entry = [workingSets: number, primary: Muscle[], secondary?: Muscle[]];

const workout = (day: Day, ...entries: Entry[]): MuscleWorkout => ({
  day,
  exercises: entries.map(([workingSets, primaryMuscles, secondaryMuscles = []]) => ({
    workingSets,
    muscles: { primaryMuscles, secondaryMuscles },
  })),
});

/** Only the parts with sets, to keep expectations short. */
const nonZero = (sets: Record<string, number>) =>
  Object.fromEntries(Object.entries(sets).filter(([, value]) => value > 0));

// A Monday.
const DAY = dayOf(new Date(2026, 0, 5).getTime());

describe('setsPerMuscle', () => {
  it('counts 1 for main muscles and 0.5 for assisting ones, over all workouts', () => {
    const sets = setsPerMuscle([
      workout(DAY, [3, ['chest'], ['triceps', 'shoulders']], [2, ['triceps']]),
      workout(DAY + 1, [1, ['chest', 'shoulders']], [4, []]),
    ]);
    expect(nonZero(sets)).toEqual({ chest: 4, triceps: 3.5, shoulders: 2.5 });
  });

  it('counts a muscle listed both ways once, as a main one', () => {
    expect(nonZero(setsPerMuscle([workout(DAY, [2, ['lats'], ['lats']])]))).toEqual({ lats: 2 });
  });

  it('has zero for every muscle without workouts', () => {
    expect(nonZero(setsPerMuscle([]))).toEqual({});
    expect(setsPerMuscle([]).neck).toBe(0);
  });
});

describe('setsPerMuscleGroup', () => {
  it('counts a set once per group, in full if any main muscle belongs to it', () => {
    const sets = setsPerMuscleGroup([
      workout(
        DAY,
        [3, ['quadriceps'], ['glutes', 'hamstrings', 'lower_back']],
        [2, ['lats'], ['middle_back', 'biceps', 'forearms']],
      ),
    ]);
    expect(nonZero(sets)).toEqual({ legs: 3, back: 3.5, arms: 1 });
  });
});

describe('trainedMuscles', () => {
  it('lists muscles with sets, most trained first', () => {
    const sets = setsPerMuscle([workout(DAY, [1, ['neck']], [3, ['chest'], ['triceps']])]);
    expect(trainedMuscles(sets)).toEqual(['chest', 'triceps', 'neck']);
    expect(mostSets(sets)).toBe(3);
  });
});

describe('periods', () => {
  const daysOf = (workouts: MuscleWorkout[]) => workouts.map(({ day }) => day);

  it('include their first and last day', () => {
    const month = monthOf(DAY);
    const [first, last] = [firstDayOf(month), firstDayOf(month + 1) - 1];
    const inMonth = [first - 1, first, last, last + 1].map((day) => workout(day));
    expect(daysOf(workoutsInMonth(inMonth, month))).toEqual([first, last]);

    const inWeek = [DAY - 1, DAY, DAY + 6, DAY + 7].map((day) => workout(day));
    expect(daysOf(workoutsInWeek(inWeek, weekOf(DAY)))).toEqual([DAY, DAY + 6]);
    expect(daysOf(workoutsBetween(inWeek, DAY - 1, DAY))).toEqual([DAY - 1, DAY]);
  });
});

describe('muscleTimeline', () => {
  const setsOf = (timeline: MuscleTimeline, muscle: Muscle) =>
    timeline.periods.map((period) => period[muscle]);

  it('has a value for each week, also those without workouts', () => {
    const timeline = muscleTimeline(
      [
        workout(DAY - 1, [9, ['chest']]),
        workout(DAY + 2, [3, ['chest'], ['triceps']]),
        workout(DAY + 6, [1, ['chest']]),
        workout(DAY + 15, [2, ['triceps']]),
        workout(DAY + 17, [9, ['chest']]),
      ],
      DAY,
      DAY + 16,
    );
    expect(timeline).toMatchObject({ unit: 'week', start: weekOf(DAY) });
    expect(setsOf(timeline, 'chest')).toEqual([4, 0, 0]);
    expect(setsOf(timeline, 'triceps')).toEqual([1.5, 0, 2]);
    expect(mondayOf(timeline.start)).toBe(DAY);
  });

  it('changes to months for more than a year', () => {
    const year = muscleTimeline([], DAY, DAY + 364);
    expect(year.unit).toBe('week');
    expect(year.periods).toHaveLength(53);

    const longer = muscleTimeline([workout(DAY + 400, [2, ['chest']])], DAY, DAY + 400);
    expect(longer).toMatchObject({ unit: 'month', start: monthOf(DAY) });
    expect(setsOf(longer, 'chest')).toEqual([...Array.from({ length: 13 }, () => 0), 2]);
  });
});

describe('heatOf', () => {
  it('goes from nothing to full, with a clear step for the first set', () => {
    expect(heatOf(0, 0)).toBe(0);
    expect(heatOf(0, 10)).toBe(0);
    expect(heatOf(0.5, 100)).toBeGreaterThan(0.2);
    expect(heatOf(5, 10)).toBeLessThan(heatOf(6, 10));
    expect(heatOf(10, 10)).toBe(1);
  });
});
