import { getTableName } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { addDatabaseChangeListener } from 'expo-sqlite';
import { useEffect, useState, type DependencyList } from 'react';

/**
 * Counter that goes up whenever a row of one of `tables` changes. Bursts of changes (a
 * transaction writes many rows, each reported on its own) collapse into one bump per frame.
 */
function useTablesVersion(tables: readonly SQLiteTable[]): number {
  const [version, setVersion] = useState(0);
  // A string is a stable effect dependency even when callers pass a new array each render.
  const names = tables.map((table) => getTableName(table)).join(',');

  useEffect(() => {
    const watched = new Set(names.split(','));
    let frame: number | null = null;
    const subscription = addDatabaseChangeListener(({ tableName }) => {
      if (!watched.has(tableName) || frame !== null) {
        return;
      }
      frame = requestAnimationFrame(() => {
        frame = null;
        setVersion((current) => current + 1);
      });
    });
    return () => {
      subscription.remove();
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, [names]);

  return version;
}

const sameDeps = (a: DependencyList, b: DependencyList) =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]));

/**
 * Live query: runs the synchronous `read` now and again after every change to `tables` or to
 * `deps`, the values `read` depends on (like a `useMemo` dependency list). Unlike drizzle's
 * `useLiveQuery`, the first render already has data, so nothing flashes empty or default.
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
