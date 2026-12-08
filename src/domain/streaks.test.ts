import { describe, expect, it } from 'vitest';
import { currentStreak, longestStreak } from './streaks';
import type { HabitHistory } from './types';

const TODAY = '2026-03-10';
const fromMar1 = (completions: string[]): HabitHistory => ({
  activePeriods: [{ start: '2026-03-01', end: null }],
  completions,
});

describe('streaks: basics', () => {
  it('is 0 for an empty history', () => {
    const empty: HabitHistory = { activePeriods: [], completions: [] };
    expect(currentStreak(empty, TODAY)).toBe(0);
    expect(longestStreak(empty, TODAY)).toBe(0);
  });

  it('is 0 for an active habit with no completions', () => {
    expect(currentStreak(fromMar1([]), TODAY)).toBe(0);
    expect(longestStreak(fromMar1([]), TODAY)).toBe(0);
  });

  it('counts a single completion today', () => {
    const h = fromMar1([TODAY]);
    expect(currentStreak(h, TODAY)).toBe(1);
    expect(longestStreak(h, TODAY)).toBe(1);
  });

  it('keeps a streak alive while today is pending (completed only yesterday)', () => {
    const h = fromMar1(['2026-03-09']);
    expect(currentStreak(h, TODAY)).toBe(1);
  });

  it('drops to 0 when yesterday was missed and today is pending', () => {
    const h = fromMar1(['2026-03-08']);
    expect(currentStreak(h, TODAY)).toBe(0);
    expect(longestStreak(h, TODAY)).toBe(1);
  });

  it('counts consecutive days ending today', () => {
    const h = fromMar1(['2026-03-07', '2026-03-08', '2026-03-09', '2026-03-10']);
    expect(currentStreak(h, TODAY)).toBe(4);
  });

  it('is broken by a single missed day', () => {
    // Mar 1-5 done, Mar 6 missed, Mar 7-9 done, today pending.
    const h = fromMar1([
      '2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05',
      '2026-03-07', '2026-03-08', '2026-03-09',
    ]);
    expect(currentStreak(h, TODAY)).toBe(3);
    expect(longestStreak(h, TODAY)).toBe(5);
  });
});

describe('streaks: calendar boundaries', () => {
  it('spans a month boundary', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2026-01-20', end: null }],
      completions: ['2026-01-29', '2026-01-30', '2026-01-31', '2026-02-01', '2026-02-02'],
    };
    expect(currentStreak(h, '2026-02-02')).toBe(5);
  });

  it('spans a year boundary', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2025-12-01', end: null }],
      completions: ['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02'],
    };
    expect(currentStreak(h, '2026-01-03')).toBe(4); // today pending
    expect(longestStreak(h, '2026-01-03')).toBe(4);
  });

  it('includes a leap day', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2024-02-01', end: null }],
      completions: ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'],
    };
    expect(currentStreak(h, '2024-03-01')).toBe(4);
  });

  it('does not invent a Feb 29 in a non-leap year', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2023-02-01', end: null }],
      completions: ['2023-02-27', '2023-02-28', '2023-03-01'],
    };
    expect(currentStreak(h, '2023-03-01')).toBe(3);
  });
});

describe('streaks: archiving', () => {
  it('skips an archived gap in the middle of a streak (not missed, not counted)', () => {
    // Active Mar 1-4, archived Mar 5-7, unarchived Mar 8.
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-01', end: '2026-03-04' },
        { start: '2026-03-08', end: null },
      ],
      completions: ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-08', '2026-03-09', '2026-03-10'],
    };
    expect(currentStreak(h, TODAY)).toBe(6);
    expect(longestStreak(h, TODAY)).toBe(6);
  });

  it('still breaks on a miss just before the archive', () => {
    // Mar 4 was active and missed; archiving afterwards doesn't erase that.
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-01', end: '2026-03-04' },
        { start: '2026-03-08', end: null },
      ],
      completions: ['2026-03-02', '2026-03-03', '2026-03-08', '2026-03-09', '2026-03-10'],
    };
    expect(currentStreak(h, TODAY)).toBe(3);
  });

  it('carries the streak through an unarchive today (today pending)', () => {
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-01', end: '2026-03-05' },
        { start: '2026-03-10', end: null },
      ],
      completions: ['2026-03-03', '2026-03-04', '2026-03-05'],
    };
    expect(currentStreak(h, TODAY)).toBe(3);
  });

  it('keeps the frozen streak while the habit is currently archived', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2026-03-01', end: '2026-03-06' }],
      completions: ['2026-03-04', '2026-03-05', '2026-03-06'],
    };
    expect(currentStreak(h, TODAY)).toBe(3);
  });
});

describe('streaks: messy input', () => {
  it('handles duplicates and unsorted completions', () => {
    const h = fromMar1(['2026-03-10', '2026-03-08', '2026-03-09', '2026-03-09', '2026-03-08']);
    expect(currentStreak(h, TODAY)).toBe(3);
    expect(longestStreak(h, TODAY)).toBe(3);
  });

  it('ignores completions on inactive and future dates', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2026-03-05', end: null }],
      // Mar 3-4 are before creation; Mar 11 is in the future.
      completions: ['2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-11'],
    };
    expect(longestStreak(h, TODAY)).toBe(2);
    expect(currentStreak(h, TODAY)).toBe(0);
  });
});
