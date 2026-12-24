import { forEachParallel } from './parallel';

const tick = () => new Promise<void>((resolve) => setImmediate(resolve));

describe('forEachParallel', () => {
  it('runs every item once, within the limit', async () => {
    const done: number[] = [];
    let running = 0;
    let most = 0;
    await forEachParallel([1, 2, 3, 4, 5, 6, 7], 3, async (item) => {
      running += 1;
      most = Math.max(most, running);
      await tick();
      running -= 1;
      done.push(item);
    });
    expect(done.sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(most).toBe(3);
  });

  it('starts nothing more after a failure and waits for what is running', async () => {
    const started: number[] = [];
    const finished: number[] = [];
    const result = forEachParallel([1, 2, 3, 4], 2, async (item) => {
      started.push(item);
      if (item === 1) {
        throw new Error('no connection');
      }
      await tick();
      finished.push(item);
    });
    await expect(result).rejects.toThrow('no connection');
    expect(started).toEqual([1, 2]);
    expect(finished).toEqual([2]);
  });

  it('accepts an empty list', async () => {
    await expect(forEachParallel([], 4, () => Promise.reject())).resolves.toBeUndefined();
  });
});
