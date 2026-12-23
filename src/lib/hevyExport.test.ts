import { readFileSync } from 'node:fs';
import path from 'node:path';

import { parseHevyExport, type HevyFile } from './hevyExport';
import { makeImportedSet } from './testing/importedSet';

const FIXTURE = readFileSync(path.join(__dirname, '__fixtures__', 'hevy-export.csv'), 'utf8');

const localTime = (year: number, month: number, day: number, hours: number, minutes: number) =>
  new Date(year, month - 1, day, hours, minutes).getTime();

const COLUMNS = {
  title: 'Synthetic',
  start_time: '14 Mar 2025, 18:05',
  end_time: '14 Mar 2025, 19:05',
  description: '',
  exercise_title: 'Moon Lift',
  superset_id: '',
  exercise_notes: '',
  set_index: '0',
  set_type: 'normal',
  weight_kg: '50',
  reps: '5',
  distance_km: '',
  duration_seconds: '',
  rpe: '',
};

/** An export with one row for each of `rows`, which name only what differs from `COLUMNS`. */
function exportOf(...rows: Partial<typeof COLUMNS>[]): string {
  const names = Object.keys(COLUMNS) as (keyof typeof COLUMNS)[];
  const lines = rows.map((row) =>
    names.map((name) => `"${{ ...COLUMNS, ...row }[name]}"`).join(','),
  );
  return [names.join(','), ...lines].join('\n');
}

function parsed(text: string): HevyFile {
  const result = parseHevyExport(text);
  if (!result.ok) {
    throw new Error(result.problem);
  }
  return result.file;
}

const onlySet = (text: string) => parsed(text).workouts[0]?.exercises[0]?.sets[0];

describe('parseHevyExport', () => {
  it('reads workouts with their times, notes, supersets and sets', () => {
    const { workouts, skippedRows } = parsed(FIXTURE);
    expect(skippedRows).toBe(0);
    expect(workouts.map(({ name }) => name)).toEqual(['Synthetic push 💪', 'Synthetic mix']);
    expect(workouts[0]).toEqual({
      name: 'Synthetic push 💪',
      note: 'Felt "light",\nslept well',
      startedAt: localTime(2025, 3, 14, 18, 5),
      endedAt: localTime(2025, 3, 14, 19, 20),
      exercises: [
        {
          name: 'Bench Press (Barbell)',
          supersetGroup: null,
          note: 'Pause on the chest',
          sets: [
            makeImportedSet({ setType: 'warmup', weightKg: 40, reps: 10 }),
            makeImportedSet({ weightKg: 81.25, reps: 5, rpe: 8.5 }),
            makeImportedSet({ setType: 'failure', weightKg: 81.25, reps: 4, rpe: 10 }),
          ],
        },
        {
          name: 'Lateral Raise (Dumbbell)',
          supersetGroup: 0,
          note: null,
          sets: [
            makeImportedSet({ weightKg: 11, reps: 12 }),
            makeImportedSet({ setType: 'drop', weightKg: 7, reps: 15 }),
          ],
        },
        {
          name: 'Triceps Rope Pushdown',
          supersetGroup: 0,
          note: null,
          sets: [makeImportedSet({ weightKg: 23, reps: 12 })],
        },
      ],
    });
  });

  it('reads body weight, time and distance, with assistance as a negative weight', () => {
    const [, mix] = parsed(FIXTURE).workouts;
    expect(mix?.startedAt).toBe(localTime(2025, 3, 2, 9, 30));
    expect(mix?.exercises.map(({ name, sets }) => [name, sets])).toEqual([
      ['Pull Up (Assisted)', [makeImportedSet({ weightKg: -31, reps: 8 })]],
      ['Push Up', [makeImportedSet({ reps: 21 })]],
      ['Plank', [makeImportedSet({ durationS: 75 })]],
      ['Treadmill', [makeImportedSet({ distanceM: 2500, durationS: 900 })]],
      ['Moon Lift (Machine)', [makeImportedSet({ weightKg: 55, reps: 9 })]],
    ]);
  });

  it('converts pounds and miles', () => {
    const set = onlySet(
      exportOf({ weight_kg: '100', distance_km: '2', duration_seconds: '600' })
        .replace('weight_kg', 'weight_lbs')
        .replace('distance_km', 'distance_miles'),
    );
    expect(set?.weightKg).toBeCloseTo(45.359237);
    expect(set?.distanceM).toBeCloseTo(3218.688);
  });

  it('starts a new entry when the same exercise comes up again', () => {
    const { workouts } = parsed(
      exportOf(
        { set_index: '0' },
        { set_index: '1' },
        { set_index: '0' },
        { exercise_title: 'Sun Lift' },
        { set_index: '0' },
      ),
    );
    expect(workouts[0]?.exercises.map(({ name, sets }) => [name, sets.length])).toEqual([
      ['Moon Lift', 2],
      ['Moon Lift', 1],
      ['Sun Lift', 1],
      ['Moon Lift', 1],
    ]);
  });

  it('keeps workouts apart by start and title', () => {
    const { workouts } = parsed(
      exportOf({}, { title: 'Other' }, { start_time: '15 Mar 2025, 18:05' }, { set_index: '1' }),
    );
    expect(workouts.map(({ exercises }) => exercises[0]?.sets.length)).toEqual([2, 1, 1]);
  });

  it('ends a workout at its start when the end is missing or earlier', () => {
    for (const end_time of ['', 'later', '13 Mar 2025, 18:05']) {
      const [workout] = parsed(exportOf({ end_time })).workouts;
      expect(workout?.endedAt).toBe(workout?.startedAt);
    }
  });

  it.each(['mystery', 'constructor'])('keeps a set of type %s and with an odd RPE', (set_type) => {
    expect(onlySet(exportOf({ set_type, rpe: '42' }))).toEqual(
      makeImportedSet({ weightKg: 50, reps: 5 }),
    );
  });

  it.each([
    ['no exercise', { exercise_title: ' ' }],
    ['no start', { start_time: '' }],
    ['another date format', { start_time: '2025-03-14 18:05' }],
    ['a day that does not exist', { start_time: '31 Feb 2025, 18:05' }],
    ['an unknown month', { start_time: '14 Foo 2025, 18:05' }],
    ['a time that does not exist', { start_time: '14 Mar 2025, 25:05' }],
    ['a broken weight', { weight_kg: 'heavy' }],
    ['a negative weight', { weight_kg: '-5' }],
    ['a broken distance', { distance_km: 'far' }],
    ['a broken time', { duration_seconds: '1:30' }],
    ['half a rep', { reps: '7.5' }],
    ['a weight alone', { reps: '' }],
    ['no set index', { set_index: '' }],
    ['a broken set index', { set_index: 'x' }],
    ['no reps done', { reps: '0' }],
    ['a distance alone', { reps: '', distance_km: '2' }],
  ])('leaves out a row with %s', (_, row) => {
    const { workouts, skippedRows } = parsed(exportOf({}, { set_index: '1', ...row }));
    expect(skippedRows).toBe(1);
    expect(workouts.flatMap(({ exercises }) => exercises.flatMap(({ sets }) => sets))).toHaveLength(
      1,
    );
  });

  it('refuses other files', () => {
    const unreadable = { ok: false, problem: 'unreadable' };
    expect(parseHevyExport('')).toEqual(unreadable);
    expect(parseHevyExport('{"app":"irongraph"}')).toEqual(unreadable);
    expect(parseHevyExport('date,weight_kg\n"1 Jan 2025",80')).toEqual(unreadable);
    expect(parseHevyExport(FIXTURE.slice(0, FIXTURE.indexOf('slept')))).toEqual(unreadable);
  });

  it.each(['weight_kg', 'distance_km', 'reps', 'set_type'])('refuses a file without %s', (name) => {
    expect(parseHevyExport(exportOf({}).replace(name, 'renamed')).ok).toBe(false);
  });

  it('tells when there is nothing to import', () => {
    const empty = { ok: false, problem: 'empty' };
    expect(parseHevyExport(exportOf())).toEqual(empty);
    expect(parseHevyExport(exportOf({ start_time: 'yesterday' }))).toEqual(empty);
  });
});
