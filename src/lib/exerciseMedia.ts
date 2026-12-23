import media from '../../assets/data/exercise-media.json';

const ANIMATIONS: Readonly<Record<string, string>> = media.animations;

/** The file with the animation of a library exercise; null when there is none that fits. */
export function animationFileName(libraryId: string | null): string | null {
  return libraryId === null ? null : (ANIMATIONS[libraryId] ?? null);
}
