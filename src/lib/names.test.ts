import { nameError, truncateName } from './names';

describe('nameError', () => {
  it('needs a name within the limit', () => {
    expect(nameError('', 10)).toBe('nameRequired');
    expect(nameError('Summer', 10)).toBeNull();
    expect(nameError('x'.repeat(10), 10)).toBeNull();
    expect(nameError('Summer cut 2027', 10)).toBe('nameTooLong');
  });
});

describe('truncateName', () => {
  it('cuts long names without splitting an emoji', () => {
    expect(truncateName('Leg day', 10)).toBe('Leg day');
    expect(truncateName('Leg day at the gym', 8)).toBe('Leg day');
    expect(truncateName('Legs 💪', 6)).toBe('Legs');
    expect(truncateName('Legs 💪', 7)).toBe('Legs 💪');
  });
});
