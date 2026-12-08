import { describe, expect, it } from 'vitest';
import { canEdit, monthGrid } from './calendar';
import type { HabitHistory } from './types';

describe('monthGrid', () => {
  const h: HabitHistory = {
    activePeriods: [{ start: '2026-03-03', end: null }],
    completions: ['2026-03-04', '2026-03-06'],
  };

  it('returns a status for every day of the month (month is 1-12)', () => {
    const grid = monthGrid(h, 2026, 3, '2026-03-10');
    expect(grid).toHaveLength(31);
    const statusOn = (day: number) => grid[day - 1]?.status;

    expect(grid[0]).toEqual({ date: '2026-03-01', status: 'inactive' });
    expect(statusOn(3)).toBe('missed');
    expect(statusOn(4)).toBe('completed');
    expect(statusOn(5)).toBe('missed');
    expect(statusOn(6)).toBe('completed');
    expect(statusOn(10)).toBe('pending');
    expect(statusOn(11)).toBe('future');
    expect(grid[30]).toEqual({ date: '2026-03-31', status: 'future' });
  });

  it('handles February in leap and non-leap years', () => {
    const leap = monthGrid(h, 2024, 2, '2026-03-10');
    expect(leap).toHaveLength(29);
    expect(leap[28]?.date).toBe('2024-02-29');

    expect(monthGrid(h, 2026, 2, '2026-03-10')).toHaveLength(28);
  });

  it('throws for a month outside 1-12', () => {
    expect(() => monthGrid(h, 2026, 0, '2026-03-10')).toThrow();
    expect(() => monthGrid(h, 2026, 13, '2026-03-10')).toThrow();
  });
});

describe('canEdit', () => {
  const today = '2026-03-10';

  it('allows today and yesterday only', () => {
    expect(canEdit('2026-03-10', today)).toBe(true);
    expect(canEdit('2026-03-09', today)).toBe(true);
    expect(canEdit('2026-03-08', today)).toBe(false);
    expect(canEdit('2026-03-11', today)).toBe(false);
  });

  it('allows yesterday across month and year boundaries', () => {
    expect(canEdit('2026-02-28', '2026-03-01')).toBe(true);
    expect(canEdit('2025-12-31', '2026-01-01')).toBe(true);
  });
});
