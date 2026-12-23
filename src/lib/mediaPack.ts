// With its extension, so that Node can load this file for scripts/build-exercise-media.ts.
import { isInteger, isRecord, isText, listOf, parseJson, type Check } from './guards.ts';

/**
 * A media pack is one file that holds many, to move them from a computer to the phone in one go:
 * the length of the index in 4 bytes, the index as JSON, then the contents of the files in the
 * order of the index.
 */
const FORMAT = 'irongraph-media-1';
const LENGTH_BYTES = 4;
/** Far more than an index needs; a larger one means it is some other file. */
const MAX_INDEX_BYTES = 1_000_000;

export type MediaFile = { name: string; bytes: Uint8Array };

type IndexEntry = { name: string; size: number };

/** Names become file names on the phone, so they must not lead anywhere else. */
const isIndexEntry: Check<IndexEntry> = (value): value is IndexEntry =>
  isRecord(value) &&
  isText(value.name) &&
  /^[\w-]+(\.\w+)?$/.test(value.name) &&
  isInteger(value.size) &&
  value.size > 0;

const isIndex = listOf(isIndexEntry);

/** Throws for a file that `unpack` would reject: an empty one, or one with an unsafe name. */
export function pack(files: readonly MediaFile[]): Uint8Array {
  const entries = files.map(({ name, bytes }) => {
    const entry = { name, size: bytes.length };
    if (!isIndexEntry(entry)) {
      throw new Error(`Cannot pack "${name}" of ${bytes.length} bytes`);
    }
    return entry;
  });
  const index = new TextEncoder().encode(JSON.stringify({ format: FORMAT, files: entries }));
  const contentSize = entries.reduce((total, { size }) => total + size, 0);
  const packed = new Uint8Array(LENGTH_BYTES + index.length + contentSize);
  new DataView(packed.buffer).setUint32(0, index.length);
  let offset = LENGTH_BYTES;
  for (const part of [index, ...files.map(({ bytes }) => bytes)]) {
    packed.set(part, offset);
    offset += part.length;
  }
  return packed;
}

/** Thrown for a file that is not a media pack, or not all of one. */
export class UnreadablePackError extends Error {}

/** Reads the next bytes of a pack; fewer than asked for at its end. */
type ReadBytes = (length: number) => Promise<Uint8Array>;

async function readExactly(read: ReadBytes, length: number): Promise<Uint8Array> {
  const bytes = await read(length);
  if (bytes.length !== length) {
    throw new UnreadablePackError('The file ends too early');
  }
  return bytes;
}

async function readIndex(read: ReadBytes): Promise<IndexEntry[]> {
  const prefix = await readExactly(read, LENGTH_BYTES);
  const length = new DataView(prefix.buffer, prefix.byteOffset).getUint32(0);
  if (length > MAX_INDEX_BYTES) {
    throw new UnreadablePackError('Not a media pack');
  }
  const index = parseJson(new TextDecoder().decode(await readExactly(read, length)));
  if (!isRecord(index) || index.format !== FORMAT || !isIndex(index.files)) {
    throw new UnreadablePackError('Not a media pack');
  }
  return index.files;
}

/** Hands over the files of a pack one by one, with how much of the pack is done after each. */
export async function unpack(
  read: ReadBytes,
  onFile: (file: MediaFile, fraction: number) => Promise<void>,
): Promise<void> {
  const files = await readIndex(read);
  for (const [index, { name, size }] of files.entries()) {
    await onFile({ name, bytes: await readExactly(read, size) }, (index + 1) / files.length);
  }
}
