import { describe, expect, it } from 'vitest';
import { canToggle, toggleCompletion } from './checkins';
import type { HabitHistory } from './types';

const TODAY = '2026-03-10';
const active = (completions: string[]): HabitHistory => ({
  activePeriods: [{ start: '2026-03-01', end: null }],
  completions,
});

describe('canToggle', () => {
  it('allows today and yesterday on an active habit', () => {
    expect(canToggle('2026-03-10', active([]), TODAY)).toBe(true);
    expect(canToggle('2026-03-09', active([]), TODAY)).toBe(true);
  });

  it('refuses days outside the edit window', () => {
    expect(canToggle('2026-03-08', active([]), TODAY)).toBe(false);
    expect(canToggle('2026-03-11', active([]), TODAY)).toBe(false);
  });

  it('refuses inactive days, even inside the edit window', () => {
    const archived: HabitHistory = { activePeriods: [{ start: '2026-03-01', end: '2026-03-05' }], completions: [] };
    expect(canToggle(TODAY, archived, TODAY)).toBe(false);

    const createdToday: HabitHistory = { activePeriods: [{ start: TODAY, end: null }], completions: [] };
    expect(canToggle('2026-03-09', createdToday, TODAY)).toBe(false);
  });
});

describe('toggleCompletion', () => {
  it('marks an uncompleted day', () => {
    expect(toggleCompletion(active([]), TODAY, TODAY).completions).toEqual([TODAY]);
  });

  it('unmarks a completed day, removing duplicates too', () => {
    const h = active(['2026-03-09', TODAY, TODAY]);
    expect(toggleCompletion(h, TODAY, TODAY).completions).toEqual(['2026-03-09']);
  });

  it('works for yesterday', () => {
    expect(toggleCompletion(active([]), '2026-03-09', TODAY).completions).toEqual(['2026-03-09']);
  });

  it('returns the same history object when the day is not editable', () => {
    const h = active([]);
    expect(toggleCompletion(h, '2026-03-08', TODAY)).toBe(h);
  });

  it('does not mutate the input', () => {
    const h = active(['2026-03-09']);
    toggleCompletion(h, TODAY, TODAY);
    expect(h.completions).toEqual(['2026-03-09']);
  });
});
