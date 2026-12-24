/**
 * Runs `task` for every item, for at most `limit` of them at once. After a failure it starts no
 * more, and rejects when the tasks that were still running are done.
 */
export async function forEachParallel<T>(
  items: readonly T[],
  limit: number,
  task: (item: T) => Promise<void>,
): Promise<void> {
  // One iterator for all, so each of them takes the next item that is left.
  const queue = items.values();
  const failures: unknown[] = [];
  const work = async () => {
    for (const item of queue) {
      if (failures.length > 0) {
        return;
      }
      try {
        await task(item);
      } catch (error) {
        failures.push(error);
      }
    }
  };
  await Promise.all(Array.from({ length: limit }, work));
  if (failures.length > 0) {
    throw failures[0];
  }
}
