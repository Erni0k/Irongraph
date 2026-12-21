/** Fills a buffer of the given length with cryptographically secure random bytes. */
export type RandomBytes = (length: number) => Uint8Array;

const hex = (bytes: Uint8Array, from: number, to: number) =>
  Array.from(bytes.subarray(from, to), (byte) => byte.toString(16).padStart(2, '0')).join('');

/**
 * Formats a UUID version 7 (RFC 9562): a 48-bit UTC millisecond timestamp followed by
 * random bits. IDs created later sort later, which keeps SQLite index inserts append-only.
 * `random` must hold at least 10 bytes.
 */
export function formatUuidV7(timestampMs: number, random: Uint8Array): string {
  if (!Number.isInteger(timestampMs) || timestampMs < 0 || timestampMs >= 2 ** 48) {
    throw new RangeError(`UUIDv7 timestamp out of range: ${timestampMs}`);
  }
  if (random.length < 10) {
    throw new RangeError('UUIDv7 needs at least 10 random bytes');
  }

  const bytes = new Uint8Array(16);
  let time = timestampMs;
  for (let index = 5; index >= 0; index -= 1) {
    bytes[index] = time % 256;
    time = Math.floor(time / 256);
  }
  bytes.set(random.subarray(0, 10), 6);
  bytes[6] = 0x70 | ((bytes[6] ?? 0) & 0x0f); // version 7
  bytes[8] = 0x80 | ((bytes[8] ?? 0) & 0x3f); // RFC 9562 variant

  return [
    hex(bytes, 0, 4),
    hex(bytes, 4, 6),
    hex(bytes, 6, 8),
    hex(bytes, 8, 10),
    hex(bytes, 10, 16),
  ].join('-');
}

/** Returns a function that creates a new UUIDv7 on every call. */
export function createIdGenerator(randomBytes: RandomBytes, now: () => number = Date.now) {
  return (): string => formatUuidV7(now(), randomBytes(10));
}
