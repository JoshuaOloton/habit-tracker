import { canEdit } from './calendar';
import { dayStatus } from './status';
import type { HabitHistory, LocalDate } from './types';

/**
 * Can the user mark or unmark this day? It must be inside the edit window
 * (today or yesterday) and on an active day — archived days stay untouched.
 */
export function canToggle(date: LocalDate, history: HabitHistory, today: LocalDate): boolean {
  if (!canEdit(date, today)) return false;
  const status = dayStatus(date, history, today);
  return status !== 'inactive' && status !== 'future';
}

/**
 * Returns a new history with `date` marked (if it wasn't) or unmarked (if it was).
 * If the day can't be toggled, returns the same object unchanged, so callers can
 * detect a no-op with `===`.
 */
export function toggleCompletion(history: HabitHistory, date: LocalDate, today: LocalDate): HabitHistory {
  if (!canToggle(date, history, today)) return history;
  const completions = history.completions.includes(date)
    ? history.completions.filter((d) => d !== date) // also drops any duplicates
    : [...history.completions, date];
  return { ...history, completions };
}
