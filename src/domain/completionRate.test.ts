import { describe, expect, it } from 'vitest';
import { completionRate } from './completionRate';
import type { HabitHistory } from './types';

const TODAY = '2026-03-10';
const MARCH_SO_FAR = { start: '2026-03-01', end: TODAY };
const fromMar1 = (completions: string[]): HabitHistory => ({
  activePeriods: [{ start: '2026-03-01', end: null }],
  completions,
});
const firstFour = ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04'];

describe('completionRate', () => {
  it('leaves today out of the denominator while it is pending', () => {
    expect(completionRate(fromMar1(firstFour), MARCH_SO_FAR, TODAY)).toEqual({
      completed: 4,
      total: 9,
      rate: 4 / 9,
    });
  });

  it('counts today once it is completed', () => {
    expect(completionRate(fromMar1([...firstFour, TODAY]), MARCH_SO_FAR, TODAY)).toEqual({
      completed: 5,
      total: 10,
      rate: 0.5,
    });
  });

  it('excludes archived days from both sides', () => {
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-01', end: '2026-03-03' },
        { start: '2026-03-07', end: null },
      ],
      completions: ['2026-03-01', '2026-03-02', '2026-03-05', '2026-03-07'],
    };
    // Active elapsed days: Mar 1, 2, 3, 7, 8, 9 (today pending). Mar 5 is inactive.
    expect(completionRate(h, MARCH_SO_FAR, TODAY)).toEqual({ completed: 3, total: 6, rate: 0.5 });
  });

  it('excludes future days in the range', () => {
    const allSoFar = ['01', '02', '03', '04', '05', '06', '07', '08', '09'].map((d) => `2026-03-${d}`);
    const result = completionRate(
      fromMar1(allSoFar),
      { start: '2026-03-01', end: '2026-03-31' },
      TODAY,
    );
    expect(result).toEqual({ completed: 9, total: 9, rate: 1 });
  });

  it('counts duplicate completions once', () => {
    const result = completionRate(
      fromMar1(['2026-03-01', '2026-03-01']),
      { start: '2026-03-01', end: '2026-03-02' },
      '2026-03-02',
    );
    expect(result).toEqual({ completed: 1, total: 1, rate: 1 });
  });

  it('returns a null rate when no active day has elapsed', () => {
    const future = { start: '2026-03-15', end: '2026-03-20' };
    expect(completionRate(fromMar1([]), future, TODAY)).toEqual({ completed: 0, total: 0, rate: null });

    const beforeCreation = { start: '2026-02-01', end: '2026-02-28' };
    expect(completionRate(fromMar1([]), beforeCreation, TODAY).rate).toBeNull();
  });

  it('returns a null rate for a range whose start is after its end', () => {
    const backwards = { start: '2026-03-05', end: '2026-03-01' };
    expect(completionRate(fromMar1(firstFour), backwards, TODAY).rate).toBeNull();
  });
});
