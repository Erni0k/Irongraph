/** The list with the item at `from` taken out and put back at `to`; out-of-range moves are no-ops. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  'worklet';
  const result = [...items];
  if (from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) {
    return result;
  }
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item as T);
  return result;
}

/** The slot a row dragged by `translation` from slot `from` would drop into. Rows have equal height. */
export function dragTargetIndex(
  from: number,
  translation: number,
  rowHeight: number,
  count: number,
): number {
  'worklet';
  if (count <= 0 || rowHeight <= 0) {
    return from;
  }
  const target = from + Math.round(translation / rowHeight);
  return Math.min(Math.max(target, 0), count - 1);
}

/** How far a resting row at `index` moves aside while a row is dragged from `from` to `to`. */
export function dragShift(index: number, from: number, to: number, rowHeight: number): number {
  'worklet';
  if (from < to && index > from && index <= to) {
    return -rowHeight;
  }
  if (to < from && index >= to && index < from) {
    return rowHeight;
  }
  return 0;
}
