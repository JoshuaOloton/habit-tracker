import { describe, expect, it } from 'vitest';
import {
  addDays,
  dayOfWeek,
  daysInMonth,
  diffDays,
  eachDay,
  isValidLocalDate,
  shiftMonth,
  todayInTimeZone,
} from './dates';

describe('isValidLocalDate', () => {
  it('accepts real calendar days', () => {
    expect(isValidLocalDate('2026-03-01')).toBe(true);
    expect(isValidLocalDate('2024-02-29')).toBe(true);
  });

  it('rejects impossible days and malformed strings', () => {
    expect(isValidLocalDate('2023-02-29')).toBe(false);
    expect(isValidLocalDate('2026-02-30')).toBe(false);
    expect(isValidLocalDate('2026-13-01')).toBe(false);
    expect(isValidLocalDate('2026-1-01')).toBe(false);
    expect(isValidLocalDate('2026-01-01T00:00')).toBe(false);
    expect(isValidLocalDate('abc')).toBe(false);
  });
});

describe('addDays', () => {
  it('rolls over months and years', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('handles leap days', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-29', 1)).toBe('2024-03-01');
    expect(addDays('2023-02-28', 1)).toBe('2023-03-01');
  });

  it('throws on a malformed date', () => {
    expect(() => addDays('2026-02-30', 1)).toThrow();
  });
});

describe('diffDays', () => {
  it('counts whole days between two dates', () => {
    expect(diffDays('2024-02-28', '2024-03-01')).toBe(2);
    expect(diffDays('2023-02-28', '2023-03-01')).toBe(1);
    expect(diffDays('2025-12-31', '2026-01-01')).toBe(1);
    expect(diffDays('2026-01-01', '2025-12-31')).toBe(-1);
    expect(diffDays('2026-03-10', '2026-03-10')).toBe(0);
  });
});

describe('daysInMonth', () => {
  it('knows month lengths, including leap-year rules', () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(1900, 2)).toBe(28);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
  });
});

describe('eachDay', () => {
  it('lists every day inclusive, across a year boundary', () => {
    expect(eachDay('2025-12-30', '2026-01-02')).toEqual([
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
    ]);
  });

  it('returns an empty list when start is after end', () => {
    expect(eachDay('2026-01-02', '2026-01-01')).toEqual([]);
  });
});

describe('dayOfWeek', () => {
  it('returns 0 for Sunday through 6 for Saturday', () => {
    expect(dayOfWeek('2026-03-01')).toBe(0); // Sunday
    expect(dayOfWeek('2026-12-09')).toBe(3); // Wednesday
    expect(dayOfWeek('2024-02-29')).toBe(4); // Thursday (leap day)
    expect(dayOfWeek('2000-01-01')).toBe(6); // Saturday
  });
});

describe('shiftMonth', () => {
  it('moves by months across year boundaries (month is 1-12)', () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftMonth(2026, 3, -14)).toEqual({ year: 2025, month: 1 });
    expect(shiftMonth(2026, 6, 0)).toEqual({ year: 2026, month: 6 });
  });
});

describe('todayInTimeZone', () => {
  it('gives different local days for the same UTC instant', () => {
    // 03:30 UTC: 04:30 on Mar 1 in Lagos (UTC+1), 19:30 on Feb 28 in Los Angeles (UTC-8).
    const instant = new Date('2026-03-01T03:30:00Z');
    expect(todayInTimeZone(instant, 'Africa/Lagos')).toBe('2026-03-01');
    expect(todayInTimeZone(instant, 'America/Los_Angeles')).toBe('2026-02-28');
  });

  it('respects daylight saving time', () => {
    // 23:30 UTC in July: 00:30 on Jul 2 in Lagos, 16:30 on Jul 1 in Los Angeles (PDT, UTC-7).
    const instant = new Date('2026-07-01T23:30:00Z');
    expect(todayInTimeZone(instant, 'Africa/Lagos')).toBe('2026-07-02');
    expect(todayInTimeZone(instant, 'America/Los_Angeles')).toBe('2026-07-01');
  });
});
