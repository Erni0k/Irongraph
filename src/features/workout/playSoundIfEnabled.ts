import { data } from '@/db/client';
import { getSettings } from '@/db/repositories/settings';
import { playWorkoutSound, type WorkoutSound } from '@modules/workout-sounds';

/** Plays a sound of the live workout, unless the user turned them off. */
export function playSoundIfEnabled(sound: WorkoutSound): void {
  if (getSettings(data.db).workoutSounds) {
    playWorkoutSound(sound);
  }
}
