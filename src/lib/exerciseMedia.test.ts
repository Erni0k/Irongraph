import library from '../../assets/data/exercises.json';
import media from '../../assets/data/exercise-media.json';

import { animationFileName } from './exerciseMedia';
import { pack } from './mediaPack';

describe('exercise animations', () => {
  it('belong to exercises of the bundled library', () => {
    const ids = new Set(library.exercises.map(({ id }) => id));
    expect(Object.keys(media.animations).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('have names that fit in a media pack', () => {
    const files = Object.values(media.animations).map((name) => ({
      name,
      bytes: Uint8Array.of(1),
    }));
    expect(() => pack(files)).not.toThrow();
  });

  it('are found by library id', () => {
    expect(animationFileName('3_4_Sit-Up')).toBe('0001-2gPfomN.gif');
    expect(animationFileName('Plank')).toBeNull();
    expect(animationFileName(null)).toBeNull();
  });
});
