import { emptyPlannedSet, type PlannedExercise, type PlannedSet } from './planContent';
import { planChanges } from './planChanges';

const exercise = (
  exerciseId: string,
  sets: Partial<PlannedSet>[] = [{ targetReps: 5 }],
  supersetGroup: number | null = null,
): PlannedExercise => ({
  exerciseId,
  supersetGroup,
  restSeconds: null,
  note: null,
  sets: sets.map((set) => ({ ...emptyPlannedSet(), ...set })),
});

describe('planChanges', () => {
  it('finds nothing when the workout followed the plan', () => {
    const plan = [exercise('squat'), exercise('curl', [{}, {}], 1), exercise('raise', [{}], 1)];
    expect(planChanges(plan, structuredClone(plan))).toEqual([]);
    expect(planChanges([], [])).toEqual([]);
  });

  it('counts added and removed sets', () => {
    const plan = [exercise('squat', [{}, {}]), exercise('curl', [{}, {}, {}])];
    const workout = [exercise('squat', [{}, {}, {}]), exercise('curl', [{}])];
    expect(planChanges(plan, workout)).toEqual([
      { kind: 'setsAdded', count: 1 },
      { kind: 'setsRemoved', count: 2 },
    ]);
  });

  it('counts sets with new values or another type', () => {
    const plan = [exercise('squat', [{ targetReps: 5 }, { targetReps: 5 }, { targetReps: 5 }])];
    const workout = [
      exercise('squat', [
        { targetReps: 6 },
        { targetReps: 5, setType: 'failure' },
        { targetReps: 5 },
      ]),
    ];
    expect(planChanges(plan, workout)).toEqual([{ kind: 'setsChanged', count: 2 }]);
  });

  it('sees a swapped exercise as one removed and one added', () => {
    expect(planChanges([exercise('squat')], [exercise('press')])).toEqual([
      { kind: 'exercisesAdded', count: 1 },
      { kind: 'exercisesRemoved', count: 1 },
    ]);
  });

  it('notices a new order, but not a gap left by a removed exercise', () => {
    const plan = [exercise('a'), exercise('b'), exercise('c')];
    expect(planChanges(plan, [exercise('b'), exercise('a'), exercise('c')])).toEqual([
      { kind: 'reordered' },
    ]);
    expect(planChanges(plan, [exercise('a'), exercise('c')])).toEqual([
      { kind: 'exercisesRemoved', count: 1 },
    ]);
  });

  it('pairs repeated exercises in order', () => {
    const plan = [exercise('a', [{}]), exercise('b'), exercise('a', [{}, {}])];
    expect(planChanges(plan, structuredClone(plan))).toEqual([]);
  });

  it('notices changed supersets, but not their renumbering', () => {
    const plan = [
      exercise('a', [{}], 1),
      exercise('b', [{}], 1),
      exercise('c', [{}], 2),
      exercise('d', [{}], 2),
    ];
    expect(planChanges(plan, [exercise('c', [{}], 1), exercise('d', [{}], 1)])).toEqual([
      { kind: 'exercisesRemoved', count: 2 },
    ]);
    const unlinked = plan.map((entry) => ({ ...entry, supersetGroup: null }));
    expect(planChanges(plan, unlinked)).toEqual([{ kind: 'supersets' }]);
  });
});
