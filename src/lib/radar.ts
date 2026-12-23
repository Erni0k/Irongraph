export type Point = { x: number; y: number };

/** Which way an axis of a radar chart points: the first one up, the rest clockwise from it. */
export function radarDirection(index: number, count: number): Point {
  const angle = (2 * Math.PI * index) / count;
  return { x: Math.sin(angle), y: -Math.cos(angle) };
}

/** The corners of a radar shape around (0, 0), one per axis, `radius` away for a value of `max`. */
export const radarShape = (values: readonly number[], max: number, radius: number): Point[] =>
  values.map((value, index) => {
    const { x, y } = radarDirection(index, values.length);
    const distance = max > 0 ? (value / max) * radius : 0;
    return { x: x * distance, y: y * distance };
  });
