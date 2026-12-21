import { createIdGenerator, formatUuidV7 } from './id';

const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('formatUuidV7', () => {
  it('encodes the timestamp, version and variant', () => {
    const id = formatUuidV7(0x0189_f3a1_b2c4, new Uint8Array(10).fill(0xff));
    expect(id).toBe('0189f3a1-b2c4-7fff-bfff-ffffffffffff');
    expect(id).toMatch(UUID_V7);
  });

  it('keeps the random bits outside the version and variant fields', () => {
    expect(formatUuidV7(1, new Uint8Array(10))).toBe('00000000-0001-7000-8000-000000000000');
  });

  it('sorts by creation time', () => {
    const random = new Uint8Array(10).fill(0xab);
    const earlier = formatUuidV7(1_700_000_000_000, random);
    const later = formatUuidV7(1_700_000_000_001, new Uint8Array(10));
    expect(earlier < later).toBe(true);
  });

  it('rejects timestamps and buffers it cannot encode', () => {
    expect(() => formatUuidV7(-1, new Uint8Array(10))).toThrow(RangeError);
    expect(() => formatUuidV7(2 ** 48, new Uint8Array(10))).toThrow(RangeError);
    expect(() => formatUuidV7(1.5, new Uint8Array(10))).toThrow(RangeError);
    expect(() => formatUuidV7(1, new Uint8Array(9))).toThrow(RangeError);
  });
});

describe('createIdGenerator', () => {
  it('uses the given clock and random source', () => {
    let counter = 0;
    const next = createIdGenerator(
      (length) => new Uint8Array(length).fill((counter += 1)),
      () => 1_700_000_000_000,
    );
    const first = next();
    const second = next();
    expect(first).toMatch(UUID_V7);
    expect(second).toMatch(UUID_V7);
    expect(first).not.toBe(second);
    expect(first.slice(0, 13)).toBe(second.slice(0, 13));
  });
});
