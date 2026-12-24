import { File } from 'expo-file-system';
import { FileX } from 'lucide-react-native';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

import { t } from '@/i18n';
import { animationFileName } from '@/lib/exerciseMedia';
import { UnreadablePackError } from '@/lib/mediaPack';
import { showDialog } from '@/ui';

import {
  animationUri,
  downloadAnimations,
  hasAnimations,
  unpackAnimations,
  type OnProgress,
} from './animationFiles';

type AnimationsState = {
  /** Whether animations are on this phone. */
  added: boolean;
  /** Goes up whenever the files of the animations may have changed. */
  version: number;
  /** From 0 to 1 while animations are being added, otherwise null. */
  progress: number | null;
};

/** Shared, as adding goes on when the user leaves the settings, and must not run twice at once. */
const animationsStore = createStore<AnimationsState>(() => ({
  added: hasAnimations(),
  version: 0,
  progress: null,
}));

export const useAnimationsState = (): AnimationsState => useStore(animationsStore);

/** The animation of a library exercise; null when there is none on this phone. */
export function useAnimation(libraryId: string | null): string | null {
  // The compiler would keep the first answer, as it does not know that files change.
  'use no memo';
  useStore(animationsStore, ({ version }) => version);
  return animationUri(libraryId);
}

/** Whether an exercise would show an animation once they are added to this phone. */
export function useIsAnimationMissing(libraryId: string | null): boolean {
  const added = useStore(animationsStore, (state) => state.added);
  return !added && animationFileName(libraryId) !== null;
}

/** Adds the animations with `load`, unless that is going on already. */
async function addAnimations(
  load: (onProgress: OnProgress) => Promise<void>,
  failure: 'failed' | 'downloadFailed',
): Promise<void> {
  if (animationsStore.getState().progress !== null) {
    return;
  }
  animationsStore.setState({ progress: 0 });
  try {
    await load((progress) => animationsStore.setState({ progress }));
  } catch (error) {
    console.warn('Adding the animations failed', error);
    const problem = error instanceof UnreadablePackError ? 'unreadable' : failure;
    showDialog({
      icon: FileX,
      title: t(`animations.${problem}Title`),
      message: t(`animations.${problem}Message`),
    });
  }
  animationsStore.setState(({ version }) => ({
    added: hasAnimations(),
    version: version + 1,
    progress: null,
  }));
}

export const addAnimationsFromDownload = () => addAnimations(downloadAnimations, 'downloadFailed');

/** Adds the animations from a file the user chooses. */
export const addAnimationsFromFile = () =>
  addAnimations(async (onProgress) => {
    const { result } = await File.pickFileAsync();
    if (result !== null) {
      await unpackAnimations(result, onProgress);
    }
  }, 'failed');
