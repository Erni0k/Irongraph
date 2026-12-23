/** Apps whose exported workouts can be imported (SPEC §13). */
export const IMPORT_SOURCES = ['hevy'] as const;
export type ImportSource = (typeof IMPORT_SOURCES)[number];
