/** Name rules shared by exercises, plans, folders and workouts: required, and not too long. */

export const MAX_EXERCISE_NAME_LENGTH = 80;
export const MAX_PLAN_NAME_LENGTH = 80;
export const MAX_FOLDER_NAME_LENGTH = 60;
export const MAX_WORKOUT_NAME_LENGTH = 80;

export type NameError = 'nameRequired' | 'nameTooLong';

/** What is wrong with a normalized name, given its maximum length, or null when it is fine. */
export function nameError(name: string, max: number): NameError | null {
  if (name === '') {
    return 'nameRequired';
  }
  return name.length > max ? 'nameTooLong' : null;
}
