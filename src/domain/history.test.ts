import { describe, expect, it } from 'vitest';
import { isArchived } from './history';

describe('isArchived', () => {
  it('is false for a habit that is still active', () => {
    expect(isArchived({ activePeriods: [{ start: '2026-03-01', end: null }], completions: [] })).toBe(false);
  });

  it('is true when the latest period has ended', () => {
    expect(isArchived({ activePeriods: [{ start: '2026-03-01', end: '2026-03-05' }], completions: [] })).toBe(true);
  });

  it('is false after an unarchive, even with periods out of order', () => {
    expect(
      isArchived({
        activePeriods: [
          { start: '2026-03-10', end: null },
          { start: '2026-03-01', end: '2026-03-05' },
        ],
        completions: [],
      }),
    ).toBe(false);
  });

  it('is false for a history with no periods (nothing to archive)', () => {
    expect(isArchived({ activePeriods: [], completions: [] })).toBe(false);
  });
});
