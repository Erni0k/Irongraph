import { labelSets } from './setLabels';

describe('labelSets', () => {
  it('numbers normal sets and letters the others', () => {
    const sets = (['warmup', 'normal', 'normal', 'drop', 'failure', 'normal'] as const).map(
      (setType) => ({ setType }),
    );
    const labelled = labelSets(sets);
    expect(labelled.map(({ set }) => set)).toEqual(sets);
    expect(labelled.map(({ label }) => label)).toEqual([
      { kind: 'type', type: 'warmup' },
      { kind: 'number', number: 1 },
      { kind: 'number', number: 2 },
      { kind: 'type', type: 'drop' },
      { kind: 'type', type: 'failure' },
      { kind: 'number', number: 3 },
    ]);
  });
});
