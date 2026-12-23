import { requireNativeModule, type NativeModule } from 'expo';

/** The sounds in `android/src/main/res/raw`. `WorkoutSoundsModule.kt` knows the same names. */
export type WorkoutSound = 'setDone' | 'workoutDone';

declare class WorkoutSoundsModule extends NativeModule {
  play(sound: WorkoutSound): void;
}

const native = requireNativeModule<WorkoutSoundsModule>('WorkoutSounds');

/** Plays a sound at once, over any music, at the media volume. */
export const playWorkoutSound = (sound: WorkoutSound) => native.play(sound);
