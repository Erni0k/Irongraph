import { stepRestSeconds } from './rest';
import { MAX_REST_SECONDS } from './settings';

describe('stepRestSeconds', () => {
  it('moves by one step', () => {
    expect(stepRestSeconds(90, 1)).toBe(105);
    expect(stepRestSeconds(90, -1)).toBe(75);
  });

  it('snaps an odd value to the next step in the direction of the tap', () => {
    expect(stepRestSeconds(50, 1)).toBe(60);
    expect(stepRestSeconds(50, -1)).toBe(45);
  });

  it('stays within zero and the maximum', () => {
    expect(stepRestSeconds(0, -1)).toBe(0);
    expect(stepRestSeconds(10, -1)).toBe(0);
    expect(stepRestSeconds(MAX_REST_SECONDS, 1)).toBe(MAX_REST_SECONDS);
  });
});
