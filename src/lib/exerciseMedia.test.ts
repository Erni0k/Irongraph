import library from '../../assets/data/exercises.json';
import media from '../../assets/data/exercise-media.json';

import { ANIMATION_DOWNLOADS, animationFileName } from './exerciseMedia';
import { pack } from './mediaPack';

describe('exercise animations', () => {
  it('belong to exercises of the bundled library', () => {
    const ids = new Set(library.exercises.map(({ id }) => id));
    expect(Object.keys(media.animations).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('have names that fit in a media pack', () => {
    const files = ANIMATION_DOWNLOADS.map(({ name }) => ({ name, bytes: Uint8Array.of(1) }));
    expect(() => pack(files)).not.toThrow();
  });

  it('are each downloaded once, from a fixed revision', () => {
    const names = ANIMATION_DOWNLOADS.map(({ name }) => name);
    expect(new Set(names)).toEqual(new Set(Object.values(media.animations)));
    expect(new Set(names).size).toBe(names.length);
    expect(media.revision).toMatch(/^[0-9a-f]{40}$/);
    expect(ANIMATION_DOWNLOADS[0]).toEqual({
      name: '0001-2gPfomN.gif',
      url: `https://raw.githubusercontent.com/${media.repository}/${media.revision}/videos/0001-2gPfomN.gif`,
    });
  });

  it('are found by library id', () => {
    expect(animationFileName('3_4_Sit-Up')).toBe('0001-2gPfomN.gif');
    expect(animationFileName('Plank')).toBeNull();
    expect(animationFileName(null)).toBeNull();
  });
});
