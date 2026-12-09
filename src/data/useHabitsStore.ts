import { create } from 'zustand';
import { toggleCompletion, type LocalDate } from '@/domain';
import { getToday } from '@/lib/dates';
import { getMockHabits, type Habit } from './mockHabits';

// TEMPORARY (M3): in-memory habits so the UI can be tried for real. Resets on restart.
// M5 replaces this with TanStack Query (optimistic updates + offline queue).
//
// `today` is fixed when the app starts. If the app stays open past midnight it goes
// stale; M5 handles refreshing it (e.g. on app foreground).

type HabitsState = {
  today: LocalDate;
  habits: Habit[];
  /** Marks or unmarks a day. Does nothing outside the edit window or on inactive days. */
  toggle: (habitId: string, date: LocalDate) => void;
};

export const useHabitsStore = create<HabitsState>((set) => {
  const today = getToday();
  return {
    today,
    habits: getMockHabits(today),
    toggle: (habitId, date) =>
      set((state) => ({
        habits: state.habits.map((h) =>
          h.id === habitId ? { ...h, history: toggleCompletion(h.history, date, state.today) } : h,
        ),
      })),
  };
});
