import type { SetType } from './exerciseCatalog';

/** How a set is labelled in a list: warm-up, drop and failure sets by letter, others by number. */
export type SetLabel =
  { kind: 'number'; number: number } | { kind: 'type'; type: Exclude<SetType, 'normal'> };

/** Each set with its label; normal sets count 1, 2, 3, skipping the lettered ones. */
export function labelSets<S extends { setType: SetType }>(
  sets: readonly S[],
): { set: S; label: SetLabel }[] {
  let count = 0;
  return sets.map((set) => ({
    set,
    label:
      set.setType === 'normal'
        ? { kind: 'number', number: (count += 1) }
        : { kind: 'type', type: set.setType },
  }));
}
