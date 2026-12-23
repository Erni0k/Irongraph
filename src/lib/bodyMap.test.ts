import bundled from '../../assets/data/exercises.json';
import { BODY_MAP } from './bodyMap';
import { MUSCLES } from './exerciseCatalog';
import { parseLibrary } from './exerciseLibrary';

describe('BODY_MAP', () => {
  it('has a region for every muscle of the exercise library, and no other', () => {
    const used = parseLibrary(bundled).flatMap(({ primaryMuscles, secondaryMuscles }) => [
      ...primaryMuscles,
      ...secondaryMuscles,
    ]);
    const regions = Object.keys(BODY_MAP.muscles).sort();
    expect(regions).toEqual([...new Set(used)].sort());
    expect(regions).toEqual([...MUSCLES].sort());
  });

  it('gives every region a shape of its own', () => {
    const shapes = [...Object.values(BODY_MAP.muscles), BODY_MAP.rest];
    // Absolute starts, so shapes can be joined into one path.
    shapes.forEach((shape) => expect(shape).toMatch(/^M[\d.]+ [\d.]+.*z$/i));
    expect(new Set(shapes).size).toBe(MUSCLES.length + 1);
  });
});
