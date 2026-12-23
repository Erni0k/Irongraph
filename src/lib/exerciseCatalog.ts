/**
 * Vocabulary of the bundled exercise library (free-exercise-db), as slugs.
 * Custom exercises use the same muscles and equipment.
 */
export const MUSCLES = [
  'abdominals',
  'abductors',
  'adductors',
  'biceps',
  'calves',
  'chest',
  'forearms',
  'glutes',
  'hamstrings',
  'lats',
  'lower_back',
  'middle_back',
  'neck',
  'quadriceps',
  'shoulders',
  'traps',
  'triceps',
] as const;
export type Muscle = (typeof MUSCLES)[number];

export const EQUIPMENT = [
  'bands',
  'barbell',
  'body_only',
  'cable',
  'dumbbell',
  'exercise_ball',
  'ez_curl_bar',
  'foam_roll',
  'kettlebells',
  'machine',
  'medicine_ball',
  'other',
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const CATEGORIES = [
  'cardio',
  'olympic_weightlifting',
  'plyometrics',
  'powerlifting',
  'strength',
  'stretching',
  'strongman',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const FORCES = ['pull', 'push', 'static'] as const;
export type Force = (typeof FORCES)[number];

/** Where an exercise comes from: the bundled library or the user. */
export const EXERCISE_SOURCES = ['library', 'custom'] as const;
export type ExerciseSource = (typeof EXERCISE_SOURCES)[number];

/** How a set of an exercise is measured (SPEC §4). Every exercise has exactly one type. */
export const EXERCISE_TYPES = [
  'weight_reps',
  'bodyweight_reps',
  'duration',
  'distance_duration',
] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

/** Set types (SPEC §6). Warm-up sets never count towards records, volume or sets per muscle. */
export const SET_TYPES = ['normal', 'warmup', 'drop', 'failure'] as const;
export type SetType = (typeof SET_TYPES)[number];
