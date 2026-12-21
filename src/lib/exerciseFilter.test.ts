import {
  EMPTY_FILTER,
  emptyResultReason,
  filterExercises,
  isFilterActive,
  normalizeSearchText,
  type ExerciseFilter,
  type FilterableExercise,
} from './exerciseFilter';

const exercise = (
  name: string,
  overrides: Partial<FilterableExercise> = {},
): FilterableExercise => ({
  name,
  source: 'library',
  primaryMuscles: ['chest'],
  equipment: 'barbell',
  archived: false,
  ...overrides,
});

const names = (list: readonly FilterableExercise[], filter: Partial<ExerciseFilter>) =>
  filterExercises(list, { ...EMPTY_FILTER, ...filter }).map((item) => item.name);

describe('normalizeSearchText', () => {
  it('lowercases, strips accents and collapses punctuation', () => {
    expect(normalizeSearchText('  Bench Press (Barbell) ')).toBe('bench press barbell');
    expect(normalizeSearchText('Crème-brûlée Curl')).toBe('creme brulee curl');
    expect(normalizeSearchText('Pull-Up / Chin-Up')).toBe('pull up chin up');
    expect(normalizeSearchText('---')).toBe('');
  });
});

describe('filterExercises', () => {
  const library = [
    exercise('Barbell Bench Press'),
    exercise('Bench Dips', { primaryMuscles: ['triceps'], equipment: 'body_only' }),
    exercise('Close-Grip Bench Press', { primaryMuscles: ['triceps'] }),
    exercise('Dumbbell Flyes', { equipment: 'dumbbell' }),
    exercise('Landmine Press', {
      source: 'custom',
      primaryMuscles: ['shoulders'],
      equipment: null,
    }),
    exercise('Old Press', { source: 'custom', archived: true }),
  ];

  it('keeps the input order and hides archived exercises without a filter', () => {
    expect(names(library, {})).toEqual([
      'Barbell Bench Press',
      'Bench Dips',
      'Close-Grip Bench Press',
      'Dumbbell Flyes',
      'Landmine Press',
    ]);
  });

  it('needs every query word in the name and ranks prefix matches first', () => {
    expect(names(library, { query: 'bench' })).toEqual([
      'Bench Dips',
      'Barbell Bench Press',
      'Close-Grip Bench Press',
    ]);
    expect(names(library, { query: 'press bench' })).toEqual([
      'Barbell Bench Press',
      'Close-Grip Bench Press',
    ]);
    expect(names(library, { query: 'ress' })).toEqual([
      'Barbell Bench Press',
      'Close-Grip Bench Press',
      'Landmine Press',
    ]);
    expect(names(library, { query: 'closegrip' })).toEqual([]);
    expect(names(library, { query: 'close grip' })).toEqual(['Close-Grip Bench Press']);
  });

  it('treats a blank or punctuation-only query as no query', () => {
    expect(names(library, { query: '  - ' })).toHaveLength(5);
  });

  it('matches any of the chosen primary muscles', () => {
    expect(names(library, { muscles: ['triceps', 'shoulders'] })).toEqual([
      'Bench Dips',
      'Close-Grip Bench Press',
      'Landmine Press',
    ]);
  });

  it('matches any of the chosen equipment and skips exercises without equipment', () => {
    expect(names(library, { equipment: ['dumbbell', 'body_only'] })).toEqual([
      'Bench Dips',
      'Dumbbell Flyes',
    ]);
  });

  it('narrows to custom or to archived exercises', () => {
    expect(names(library, { customOnly: true })).toEqual(['Landmine Press']);
    expect(names(library, { archivedOnly: true })).toEqual(['Old Press']);
  });

  it('combines filters', () => {
    expect(names(library, { query: 'press', muscles: ['triceps'] })).toEqual([
      'Close-Grip Bench Press',
    ]);
  });
});

describe('isFilterActive', () => {
  it('is false only for an empty filter', () => {
    expect(isFilterActive(EMPTY_FILTER)).toBe(false);
    expect(isFilterActive({ ...EMPTY_FILTER, query: ' ' })).toBe(false);
    expect(isFilterActive({ ...EMPTY_FILTER, query: 'row' })).toBe(true);
    expect(isFilterActive({ ...EMPTY_FILTER, muscles: ['lats'] })).toBe(true);
    expect(isFilterActive({ ...EMPTY_FILTER, equipment: ['cable'] })).toBe(true);
    expect(isFilterActive({ ...EMPTY_FILTER, customOnly: true })).toBe(true);
    expect(isFilterActive({ ...EMPTY_FILTER, archivedOnly: true })).toBe(true);
  });
});

describe('emptyResultReason', () => {
  it('names the toggle when nothing else narrows the list', () => {
    expect(emptyResultReason({ ...EMPTY_FILTER, archivedOnly: true })).toBe('noArchived');
    expect(emptyResultReason({ ...EMPTY_FILTER, customOnly: true, query: ' - ' })).toBe('noCustom');
  });

  it('reports no match once a query, muscle or equipment is set', () => {
    expect(emptyResultReason({ ...EMPTY_FILTER, customOnly: true, query: 'row' })).toBe('noMatch');
    expect(emptyResultReason({ ...EMPTY_FILTER, archivedOnly: true, muscles: ['lats'] })).toBe(
      'noMatch',
    );
    expect(emptyResultReason(EMPTY_FILTER)).toBe('noMatch');
  });
});
