import {
  dayIn,
  dayOf,
  firstDayOf,
  firstIndexByDay,
  mondayOf,
  monthGrid,
  monthIn,
  monthOf,
  timeAt,
  weekOf,
} from './calendar';

// Local times, so the calendar maths holds in any time zone the tests run in.
const at = (month: number, day: number, hour = 12) => new Date(2026, month, day, hour).getTime();

describe('days and months', () => {
  it('changes the day at local midnight', () => {
    expect(dayOf(at(0, 6, 0)) - dayOf(at(0, 5, 23))).toBe(1);
    expect(dayOf(at(0, 6, 23))).toBe(dayOf(at(0, 6, 0)));
  });

  it('finds the time of day again, also around clock changes', () => {
    for (const time of [at(0, 5, 18), at(2, 29, 12), at(9, 25, 12)]) {
      expect(timeAt(dayOf(time), new Date(time).getHours() * 60)).toBe(time);
    }
  });

  it('counts months across years', () => {
    const december = monthOf(dayOf(new Date(2025, 11, 31).getTime()));
    expect(monthOf(dayOf(at(0, 1)))).toBe(december + 1);
    expect(firstDayOf(december + 1)).toBe(dayOf(at(0, 1)));
  });
});

describe('weeks', () => {
  it('run from Monday to Sunday', () => {
    // 5 January 2026 is a Monday.
    const monday = dayOf(at(0, 5));
    const week = weekOf(monday);
    expect(mondayOf(week)).toBe(monday);
    expect(weekOf(monday + 6)).toBe(week);
    expect(weekOf(monday - 1)).toBe(week - 1);
  });
});

describe('dayIn', () => {
  it('finds the day, if the month has it', () => {
    const february = monthIn(2024, 1);
    expect(dayIn(february, 1)).toBe(firstDayOf(february));
    expect(dayIn(february, 29)).toBe(firstDayOf(february + 1) - 1);
    expect(dayIn(february, 30)).toBeNull();
    expect(dayIn(february, 0)).toBeNull();
  });
});

describe('monthGrid', () => {
  const dates = (year: number, month: number) => {
    const grid = monthGrid(year * 12 + month);
    const first = firstDayOf(year * 12 + month);
    return grid.map((week) => week.map((day) => (day === null ? 0 : day - first + 1)));
  };

  it('starts weeks on Monday', () => {
    // 1 January 2026 is a Thursday.
    expect(dates(2026, 0)[0]).toEqual([0, 0, 0, 1, 2, 3, 4]);
    expect(dates(2026, 0)[4]).toEqual([26, 27, 28, 29, 30, 31, 0]);
    expect(dates(2026, 0)[5]).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('holds the longest months and leap days', () => {
    // August 2026 starts on a Saturday and needs all six weeks.
    expect(dates(2026, 7)[5]).toEqual([31, 0, 0, 0, 0, 0, 0]);
    expect(Math.max(...dates(2028, 1).flat())).toBe(29);
    // Before 1970, where day numbers are negative; 1 December 1969 was a Monday.
    expect(dates(1969, 11)[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});

describe('firstIndexByDay', () => {
  it('points to the first workout of each day', () => {
    const indexes = firstIndexByDay([at(0, 6, 18), at(0, 5, 20), at(0, 5, 8), at(0, 2)].map(dayOf));
    expect([...indexes]).toEqual([
      [dayOf(at(0, 6)), 0],
      [dayOf(at(0, 5)), 1],
      [dayOf(at(0, 2)), 3],
    ]);
  });
});
