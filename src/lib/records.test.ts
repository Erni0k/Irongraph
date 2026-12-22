import {
  estimateOneRepMax,
  highest,
  newRecords,
  repRecords,
  setBests,
  type NewRecord,
} from './records';
import type { Lift } from './workoutStats';

const lift = (weightKg: number, reps: number): Lift => ({ weightKg, reps });

/** Records as short texts: "e1rm 116.7", "5 reps 100". */
const texts = (records: readonly NewRecord[]) =>
  records.map(
    (record) =>
      `${record.kind === 'rep_record' ? `${record.reps} reps` : record.kind} ${+record.value.toFixed(1)}`,
  );

const broken = (earlier: readonly Lift[], lifts: readonly Lift[]) =>
  texts(newRecords(earlier, lifts, 'epley'));

describe('estimateOneRepMax', () => {
  it('follows Epley and Brzycki', () => {
    expect(estimateOneRepMax(lift(100, 5), 'epley')).toBeCloseTo(116.667, 3);
    expect(estimateOneRepMax(lift(100, 5), 'brzycki')).toBe(112.5);
    expect(estimateOneRepMax(lift(60, 10), 'epley')).toBeCloseTo(80);
    expect(estimateOneRepMax(lift(60, 10), 'brzycki')).toBeCloseTo(80);
  });

  it('is the weight itself for a single', () => {
    expect(estimateOneRepMax(lift(140, 1), 'epley')).toBe(140);
    expect(estimateOneRepMax(lift(140, 1), 'brzycki')).toBe(140);
  });

  it('is not estimated from more than 10 reps', () => {
    expect(estimateOneRepMax(lift(60, 11), 'epley')).toBeNull();
    expect(estimateOneRepMax(lift(60, 37), 'brzycki')).toBeNull();
  });

  it('is not estimated without added load', () => {
    expect(estimateOneRepMax(lift(0, 8), 'epley')).toBeNull();
    expect(estimateOneRepMax(lift(-20, 8), 'epley')).toBeNull();
  });
});

describe('highest', () => {
  it('skips missing values and works below zero', () => {
    expect(highest([null, -20, null, -10])).toBe(-10);
    expect(highest([null])).toBeNull();
    expect(highest([])).toBeNull();
  });
});

describe('setBests', () => {
  it('takes each metric from whichever set is best at it', () => {
    const lifts = [lift(110, 1), lift(100, 5), lift(60, 15), lift(80, 8)];
    expect(setBests(lifts, 'epley')).toEqual({
      heaviest_weight: 110,
      e1rm: expect.closeTo(116.667, 3),
      set_volume: 900,
      most_reps: 15,
    });
  });

  it('follows the formula', () => {
    // 100 × 5 wins with Epley (116.7 to 116), 90 × 8 with Brzycki (112.5 to 111.7).
    const lifts = [lift(100, 5), lift(90, 8)];
    expect(setBests(lifts, 'epley').e1rm).toBeCloseTo(116.667, 3);
    expect(setBests(lifts, 'brzycki').e1rm).toBeCloseTo(112.5, 3);
    expect(setBests([lift(90, 8)], 'brzycki').e1rm).toBeCloseTo(111.724, 3);
  });

  it('has the least assistance as the heaviest weight, but no volume or e1RM', () => {
    expect(setBests([lift(-20, 8), lift(-10, 5)], 'epley')).toEqual({
      heaviest_weight: -10,
      e1rm: null,
      set_volume: null,
      most_reps: 8,
    });
  });

  it('is empty without sets', () => {
    expect(setBests([], 'epley')).toEqual({
      heaviest_weight: null,
      e1rm: null,
      set_volume: null,
      most_reps: null,
    });
  });
});

describe('repRecords', () => {
  it('is the heaviest weight for at least that many reps, from 1 to 12', () => {
    expect(repRecords([lift(120, 1), lift(100, 5), lift(90, 3), lift(60, 20)])).toEqual([
      120, 100, 100, 100, 100, 60, 60, 60, 60, 60, 60, 60,
    ]);
  });

  it('is empty past the most reps done', () => {
    expect(repRecords([lift(0, 3)]).slice(1, 5)).toEqual([0, 0, null, null]);
    expect(repRecords([])).toHaveLength(12);
  });
});

describe('newRecords', () => {
  it('lists everything a set beats', () => {
    expect(broken([lift(100, 5)], [lift(105, 5)])).toEqual([
      'heaviest_weight 105',
      'e1rm 122.5',
      'set_volume 525',
      '5 reps 105',
    ]);
  });

  it('lists only what was beaten', () => {
    expect(broken([lift(120, 1), lift(100, 5)], [lift(100, 6)])).toEqual([
      'set_volume 600',
      '6 reps 100',
    ]);
    expect(broken([lift(120, 1), lift(100, 6)], [lift(110, 2)])).toEqual(['2 reps 110']);
    expect(broken([lift(100, 5)], [lift(102.5, 1)])).toEqual([
      'heaviest_weight 102.5',
      '1 reps 102.5',
    ]);
  });

  it('is empty when a record is only equalled or missed', () => {
    expect(broken([lift(100, 5)], [lift(100, 5)])).toEqual([]);
    expect(broken([lift(100, 5)], [lift(95, 5)])).toEqual([]);
    expect(broken([lift(100, 5)], [])).toEqual([]);
  });

  it('ignores rounding errors', () => {
    // 100 lbs converted on the way in, and the same weight one step off.
    expect(broken([lift(45.359237, 5)], [lift(45.35923700000001, 5)])).toEqual([]);
    expect(broken([lift(50, 1)], [lift(45.35923700000001, 3), lift(45.359237, 4)])).toEqual([
      'e1rm 51.4',
      'set_volume 181.4',
      '4 reps 45.4',
    ]);
  });

  it('caps rep records at 12 reps', () => {
    expect(broken([lift(60, 12)], [lift(60, 15)])).toEqual(['set_volume 900']);
    expect(broken([lift(60, 15)], [lift(62.5, 13)])).toEqual([
      'heaviest_weight 62.5',
      '12 reps 62.5',
    ]);
  });

  it('gives several sets one list with the final values', () => {
    expect(broken([lift(100, 5)], [lift(105, 5), lift(110, 3), lift(102.5, 8)])).toEqual([
      'heaviest_weight 110',
      'e1rm 129.8',
      'set_volume 820',
      '3 reps 110',
      '5 reps 105',
      '8 reps 102.5',
    ]);
  });

  it('needs something to beat: the first set ever is not a record, better ones after it are', () => {
    expect(broken([], [])).toEqual([]);
    expect(broken([], [lift(100, 5)])).toEqual([]);
    expect(broken([], [lift(100, 5), lift(100, 6)])).toEqual([
      'e1rm 120',
      'set_volume 600',
      '6 reps 100',
    ]);
  });

  it('counts more body-weight reps, less assistance and the first added load', () => {
    expect(broken([lift(0, 8)], [lift(0, 9)])).toEqual(['9 reps 0']);
    expect(broken([lift(-20, 8)], [lift(-10, 8)])).toEqual(['heaviest_weight -10', '8 reps -10']);
    expect(broken([lift(0, 8)], [lift(10, 3)])).toEqual([
      'heaviest_weight 10',
      'e1rm 11',
      'set_volume 30',
      '3 reps 10',
    ]);
  });
});
