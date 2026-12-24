// With its type, so that Node can load this file for scripts/build-exercise-media.ts.
import media from '../../assets/data/exercise-media.json' with { type: 'json' };

const ANIMATIONS: Readonly<Record<string, string>> = media.animations;

export type AnimationDownload = { name: string; url: string };

/** Where to get all files that `animationFileName` can name. Some show more than one exercise. */
export const ANIMATION_DOWNLOADS: readonly AnimationDownload[] = [
  ...new Set(Object.values(ANIMATIONS)),
]
  .sort()
  .map((name) => ({
    name,
    url: `https://raw.githubusercontent.com/${media.repository}/${media.revision}/videos/${name}`,
  }));

/** The file with the animation of a library exercise; null when there is none that fits. */
export function animationFileName(libraryId: string | null): string | null {
  return libraryId === null ? null : (ANIMATIONS[libraryId] ?? null);
}
