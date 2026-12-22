import { normalizeNote } from './notes';

describe('normalizeNote', () => {
  it('trims the note and stores a blank one as null', () => {
    expect(normalizeNote('  seat on 4\n')).toBe('seat on 4');
    expect(normalizeNote(' \n ')).toBeNull();
    expect(normalizeNote(null)).toBeNull();
  });
});
