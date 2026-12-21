import { nameError } from './names';

describe('nameError', () => {
  it('needs a name within the limit', () => {
    expect(nameError('', 10)).toBe('nameRequired');
    expect(nameError('Summer', 10)).toBeNull();
    expect(nameError('x'.repeat(10), 10)).toBeNull();
    expect(nameError('Summer cut 2027', 10)).toBe('nameTooLong');
  });
});
