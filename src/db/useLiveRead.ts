import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { useEffect, useState, type DependencyList } from 'react';

import { onTablesChange } from './onTablesChange';

/** Counter that goes up whenever `tables`, a constant list, change. */
function useTablesVersion(tables: readonly SQLiteTable[]): number {
  const [version, setVersion] = useState(0);
  useEffect(() => onTablesChange(tables, () => setVersion((current) => current + 1)), [tables]);
  return version;
}

const sameDeps = (a: DependencyList, b: DependencyList) =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]));

/**
 * Live query: runs the synchronous `read` now and again after every change to `tables` or to
 * `deps`, the values `read` depends on (like a `useMemo` dependency list). Unlike drizzle's
 * `useLiveQuery`, the first render already has data, so nothing flashes empty or default.
 * `tables` must be a constant: a new list on each render would subscribe anew each time.
 *
 * While `paused` it keeps the last value and catches up afterwards. For expensive reads of
 * screens that stay mounted out of sight, like tabs.
 */
export function useLiveRead<T>(
  read: () => T,
  tables: readonly SQLiteTable[],
  deps: DependencyList,
  { paused = false }: { paused?: boolean } = {},
): T {
  // The compiler takes `read` for pure and would keep its first result for every later version.
  'use no memo';
  const version = useTablesVersion(tables);
  const [snapshot, setSnapshot] = useState(() => ({ deps, version, value: read() }));
  // Re-read during render when the inputs or the data changed (React's "adjust state when a
  // prop changes" pattern), so the new value shows in this render already.
  if (!paused && (snapshot.version !== version || !sameDeps(snapshot.deps, deps))) {
    const next = { deps, version, value: read() };
    setSnapshot(next);
    return next.value;
  }
  return snapshot.value;
}
