import { pack, unpack, UnreadablePackError, type MediaFile } from './mediaPack';

const bytes = (...values: number[]) => Uint8Array.from(values);
const text = (value: string) => new TextEncoder().encode(value);

const FILES: MediaFile[] = [
  { name: '0001-abc.gif', bytes: bytes(1, 2, 3) },
  { name: '0002-def.gif', bytes: bytes(4, 5) },
];

/** Unpacks from memory, reading on from where the last read ended, like a file handle. */
async function unpacked(packed: Uint8Array) {
  let offset = 0;
  const files: MediaFile[] = [];
  const fractions: number[] = [];
  await unpack(
    async (length) => {
      const part = packed.slice(offset, offset + length);
      offset += part.length;
      return part;
    },
    async (file, fraction) => {
      files.push(file);
      fractions.push(fraction);
    },
  );
  return { files, fractions };
}

/** A file with this index and one byte of content, whether `pack` would make it or not. */
const withIndex = (index: unknown) => {
  const json = text(JSON.stringify(index));
  return bytes(0, 0, 0, json.length, ...json, 1);
};

const UNSAFE_NAMES = ['../irongraph.db', 'a/b.gif', '', '..'];

describe('media pack', () => {
  it('gives back the packed files in order, with the progress', async () => {
    expect(await unpacked(pack(FILES))).toEqual({ files: FILES, fractions: [0.5, 1] });
  });

  it('rejects a pack that ends too early', async () => {
    await expect(unpacked(pack(FILES).slice(0, -1))).rejects.toThrow(UnreadablePackError);
  });

  it.each([
    ['an empty file', bytes()],
    ['a GIF', text('GIF89a and a lot more after that')],
    ['JSON of another kind', withIndex({})],
  ])('rejects %s', async (_, file) => {
    await expect(unpacked(file)).rejects.toThrow(UnreadablePackError);
  });

  it.each(UNSAFE_NAMES)('neither packs nor unpacks the file name "%s"', async (name) => {
    const packed = withIndex({ format: 'irongraph-media-1', files: [{ name, size: 1 }] });
    await expect(unpacked(packed)).rejects.toThrow(UnreadablePackError);
    expect(() => pack([{ name, bytes: bytes(1) }])).toThrow();
  });

  it('does not pack an empty file', () => {
    expect(() => pack([{ name: '0001-abc.gif', bytes: bytes() }])).toThrow();
  });
});
