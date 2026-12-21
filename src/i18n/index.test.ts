import { t, tCount } from './index';
import { exerciseTypeLabel, muscleLabel, muscleList } from './labels';

describe('t', () => {
  it('returns the string for a key', () => {
    expect(t('tabs.stats')).toBe('Stats');
  });

  it('fills placeholders and leaves unknown ones visible', () => {
    expect(t('common.firstAndMore', { first: 'Chest', count: 2 })).toBe('Chest +2');
    expect(t('common.firstAndMore', { first: 'Chest' })).toBe('Chest +{count}');
  });
});

describe('tCount', () => {
  it('picks the singular only for one', () => {
    expect(tCount('exercises.count', 1)).toBe('1 exercise');
    expect(tCount('exercises.count', 0)).toBe('0 exercises');
    expect(tCount('exercises.count', 897)).toBe('897 exercises');
  });
});

describe('labels', () => {
  it('names catalog slugs', () => {
    expect(muscleLabel('lower_back')).toBe('Lower back');
    expect(exerciseTypeLabel('distance_duration')).toBe('Distance & time');
  });

  it('joins muscles or falls back to the empty text', () => {
    expect(muscleList(['chest', 'triceps'], '-')).toBe('Chest, Triceps');
    expect(muscleList([], '-')).toBe('-');
  });
});
