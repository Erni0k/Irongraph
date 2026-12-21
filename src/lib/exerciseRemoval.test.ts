import { exerciseRemoval } from './exerciseRemoval';

describe('exerciseRemoval', () => {
  it('deletes only unused custom exercises', () => {
    expect(exerciseRemoval({ source: 'custom' }, false)).toBe('delete');
    expect(exerciseRemoval({ source: 'custom' }, true)).toBe('archive');
    expect(exerciseRemoval({ source: 'library' }, false)).toBe('archive');
  });
});
