import { describe, expect, it } from 'vitest';
import { normalizeHistory } from './history';
import { dayStatus } from './status';
import { validateHistory } from './validation';
import type { HabitHistory } from './types';

const TODAY = '2026-03-10';

describe('dayStatus', () => {
  const history: HabitHistory = {
    activePeriods: [{ start: '2026-03-01', end: null }],
    completions: ['2026-03-05'],
  };

  it('returns each status for the right kind of day', () => {
    expect(dayStatus('2026-03-05', history, TODAY)).toBe('completed');
    expect(dayStatus('2026-03-04', history, TODAY)).toBe('missed');
    expect(dayStatus('2026-03-10', history, TODAY)).toBe('pending');
    expect(dayStatus('2026-03-11', history, TODAY)).toBe('future');
    expect(dayStatus('2026-02-28', history, TODAY)).toBe('inactive');
  });

  it('never marks today as missed; it is completed once checked in', () => {
    const done = { ...history, completions: [TODAY] };
    expect(dayStatus(TODAY, done, TODAY)).toBe('completed');
  });

  it('ignores a completion on a future date', () => {
    const h = { ...history, completions: ['2026-03-12'] };
    expect(dayStatus('2026-03-12', h, TODAY)).toBe('future');
  });

  it('ignores a completion on an archived (inactive) date', () => {
    const h: HabitHistory = {
      activePeriods: [
        { start: '2026-03-01', end: '2026-03-03' },
        { start: '2026-03-07', end: null },
      ],
      completions: ['2026-03-05'],
    };
    expect(dayStatus('2026-03-05', h, TODAY)).toBe('inactive');
  });

  it('treats the future of an archived habit as inactive', () => {
    const h: HabitHistory = {
      activePeriods: [{ start: '2026-03-01', end: '2026-03-06' }],
      completions: [],
    };
    expect(dayStatus('2026-03-12', h, TODAY)).toBe('inactive');
  });

  it('treats an empty history as inactive everywhere', () => {
    const empty: HabitHistory = { activePeriods: [], completions: [] };
    expect(dayStatus(TODAY, empty, TODAY)).toBe('inactive');
  });
});

describe('normalizeHistory', () => {
  it('sorts and merges overlapping or adjacent periods, and drops invalid ones', () => {
    const n = normalizeHistory({
      activePeriods: [
        { start: '2026-03-10', end: null },
        { start: '2026-03-01', end: '2026-03-04' },
        { start: '2026-03-03', end: '2026-03-05' }, // overlaps the previous one
        { start: '2026-03-06', end: '2026-03-07' }, // adjacent to it
        { start: '2026-03-09', end: '2026-03-08' }, // invalid: end before start
      ],
      completions: [],
    });
    expect(n.periods).toEqual([
      { start: '2026-03-01', end: '2026-03-07' },
      { start: '2026-03-10', end: null },
    ]);
  });

  it('de-duplicates completions', () => {
    const n = normalizeHistory({
      activePeriods: [],
      completions: ['2026-03-02', '2026-03-01', '2026-03-02'],
    });
    expect([...n.completions].sort()).toEqual(['2026-03-01', '2026-03-02']);
  });
});

describe('validateHistory', () => {
  it('reports ignored completions once each, sorted by date, plus invalid periods', () => {
    const badPeriod = { start: '2026-02-20', end: '2026-02-10' };
    const result = validateHistory(
      {
        activePeriods: [
          { start: '2026-03-01', end: '2026-03-03' },
          { start: '2026-03-07', end: null },
          badPeriod,
        ],
        completions: ['2026-03-12', '2026-03-05', '2026-03-08', '2026-03-08', '2026-03-05'],
      },
      TODAY,
    );
    expect(result.ignoredCompletions).toEqual([
      { date: '2026-03-05', reason: 'inactive' },
      { date: '2026-03-12', reason: 'future' },
    ]);
    expect(result.invalidPeriods).toEqual([badPeriod]);
  });

  it('reports nothing for a clean history', () => {
    const result = validateHistory(
      { activePeriods: [{ start: '2026-03-01', end: null }], completions: ['2026-03-02', TODAY] },
      TODAY,
    );
    expect(result).toEqual({ ignoredCompletions: [], invalidPeriods: [] });
  });
});
