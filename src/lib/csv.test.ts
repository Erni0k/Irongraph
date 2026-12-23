import { parseCsv } from './csv';

describe('parseCsv', () => {
  it('splits rows and fields, quoted or not', () => {
    expect(parseCsv('a,"b",c\n1,"2",\n')).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', ''],
    ]);
  });

  it('keeps separators, quotes and line breaks inside quotes', () => {
    expect(parseCsv('"a, b","say ""hi""","two\nlines"')).toEqual([
      ['a, b', 'say "hi"', 'two\nlines'],
    ]);
  });

  it('takes any line ending, with or without one at the end', () => {
    const rows = [
      ['a', 'b'],
      ['c', ''],
    ];
    expect(parseCsv('a,b\r\nc,')).toEqual(rows);
    expect(parseCsv('a,b\rc,\r')).toEqual(rows);
  });

  it('skips a byte order mark and blank lines', () => {
    expect(parseCsv('\uFEFF"a"\n\n\nb\n')).toEqual([['a'], ['b']]);
    expect(parseCsv('')).toEqual([]);
  });

  it.each(['"a,b', 'a,"b"c', 'a"b'])('refuses quotes that do not add up: %s', (text) => {
    expect(parseCsv(text)).toBeNull();
  });
});
