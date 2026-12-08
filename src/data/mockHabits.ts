import { addDays, type HabitHistory, type LocalDate } from '@/domain';

// Mock data for the app shell (M2–M3). M4 replaces this file with Supabase queries.

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  history: HabitHistory;
};

/**
 * Habits built relative to `today`, so the data never goes stale.
 * Each one shows a different engine case.
 */
export function getMockHabits(today: LocalDate): Habit[] {
  const day = (offset: number) => addDays(today, offset);
  /** Every day from `from` to `to` days relative to today, inclusive (e.g. -3..0). */
  const days = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => day(from + i));

  return [
    {
      id: 'read',
      name: 'Read 10 pages',
      emoji: '📚',
      // Long streak, already done today.
      history: { activePeriods: [{ start: day(-40), end: null }], completions: days(-11, 0) },
    },
    {
      id: 'water',
      name: 'Drink 2L of water',
      emoji: '💧',
      // Streak alive, today still pending.
      history: { activePeriods: [{ start: day(-20), end: null }], completions: days(-6, -1) },
    },
    {
      id: 'walk',
      name: 'Walk 20 minutes',
      emoji: '🚶',
      // A long lapse, then a comeback three days ago.
      history: {
        activePeriods: [{ start: day(-30), end: null }],
        completions: [...days(-25, -15), ...days(-3, -1)],
      },
    },
    {
      id: 'stretch',
      name: 'Stretch',
      emoji: '🤸',
      // Archived for two weeks, then unarchived. The gap is skipped, so the streak spans it.
      history: {
        activePeriods: [
          { start: day(-40), end: day(-25) },
          { start: day(-10), end: null },
        ],
        completions: [...days(-30, -25), ...days(-10, 0)],
      },
    },
    {
      id: 'meditate',
      name: 'Meditate',
      emoji: '🧘',
      // Archived 10 days ago: the streak is paused, not lost.
      history: { activePeriods: [{ start: day(-30), end: day(-10) }], completions: days(-17, -10) },
    },
  ];
}
