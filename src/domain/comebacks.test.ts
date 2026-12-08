import { describe, expect, it } from 'vitest';
import { comebacks } from './comebacks';
import type { HabitHistory } from './types';

const TODAY = '2026-03-20';
const fromMar1 = (completions: string[]): HabitHistory => ({
  activePeriods: [{ start: '2026-03-01', end: null }],
  completions,
});

describe('comebacks', () => {
  it('is empty for an empty history', () => {
    expect(comebacks({ activePeriods: [], completions: [] }, TODAY)).toEqual({
      items: [],
      count: 0,
      averageGap: null,
    });
  });

  it('does not count a return after exactly 1 missed day', () => {
    const result = comebacks(fromMar1(['2026-03-01', '2026-03-03']), TODAY);
    expect(result.count).toBe(0);
  });

  it('counts a return after exactly 2 missed days', () => {
    const result = comebacks(fromMar1(['2026-03-01', '2026-03-04']), TODAY);
    expect(result.items).toEqual([{ date: '2026-03-04', missedBefore: 2 }]);
  });

  it('counts a return after a long gap', () => {
    const result = comebacks(fromMar1(['2026-03-01', '2026-03-15']), TODAY);
    expect(result.items).toEqual([{ date: '2026-03-15', missedBefore: 13 }]);
  });

  it('does not count the very first completion, however slow the start', () => {
    expect(comebacks(fromMar1(['2026-03-04']), TODAY).count).toBe(0);
  });

  it('only counts misses after the first completion', () => {
    // Mar 1-3 missed (slow start, ignored), done Mar 4, Mar 5-6 missed, done Mar 7.
    const result = comebacks(fromMar1(['2026-03-04', '2026-03-07']), TODAY);
    expect(result.items).toEqual([{ date: '2026-03-07', missedBefore: 2 }]);
  });

  it('does not count a completion on the creation day', () => {
    expect(comebacks(fromMar1(['2026-03-01']), TODAY).count).toBe(0);
  });

  it('skips archived days when counting misses', () => {
    // Active Mar 3-5, archived Mar 6-9, active again from Mar 10.
    // Mar 4-5 missed, then archive, then done on Mar 10: 2 misses.
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-03', end: '2026-03-05' },
        { start: '2026-03-10', end: null },
      ],
      completions: ['2026-03-03', '2026-03-10'],
    };
    expect(comebacks(h, TODAY).items).toEqual([{ date: '2026-03-10', missedBefore: 2 }]);
  });

  it('never treats an archived gap alone as missed', () => {
    // Done on the last active day before the archive and the first day after it.
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-05', end: '2026-03-05' },
        { start: '2026-03-10', end: null },
      ],
      completions: ['2026-03-05', '2026-03-10'],
    };
    expect(comebacks(h, TODAY).count).toBe(0);
  });

  it('reports count and average gap across several comebacks', () => {
    // Mar 2-3 missed (2), Mar 6-8 missed (3).
    const h = fromMar1(['2026-03-01', '2026-03-04', '2026-03-05', '2026-03-09']);
    const result = comebacks(h, TODAY);
    expect(result.items).toEqual([
      { date: '2026-03-04', missedBefore: 2 },
      { date: '2026-03-09', missedBefore: 3 },
    ]);
    expect(result.count).toBe(2);
    expect(result.averageGap).toBe(2.5);
  });

  it('counts a comeback completed today', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2026-03-17', end: null }],
      completions: ['2026-03-17', TODAY], // Mar 18-19 missed
    };
    const result = comebacks(h, TODAY);
    expect(result.items).toEqual([{ date: TODAY, missedBefore: 2 }]);
  });
});
