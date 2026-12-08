import { addDays } from './dates';
import { normalizeHistory } from './history';
import { statusOn, statusesBetween } from './status';
import type { HabitHistory, LocalDate } from './types';

// Streak rules:
// - completed  → extends the streak
// - missed     → breaks it
// - inactive   → skipped (archived days neither break nor extend a streak)
// - pending    → skipped (today only; it can't break a streak until the day is over)

/**
 * Consecutive completed days ending today, or yesterday if today is still pending.
 * Walks backwards from today; skipping the pending day is what makes
 * "ends at yesterday" fall out naturally.
 */
export function currentStreak(history: HabitHistory, today: LocalDate): number {
  const normalized = normalizeHistory(history);
  const firstDay = normalized.periods[0]?.start;
  if (firstDay === undefined) return 0;

  let streak = 0;
  for (let date = today; date >= firstDay; date = addDays(date, -1)) {
    const status = statusOn(date, normalized, today);
    if (status === 'completed') streak++;
    else if (status === 'missed') break;
  }
  return streak;
}

export function longestStreak(history: HabitHistory, today: LocalDate): number {
  const normalized = normalizeHistory(history);
  const firstDay = normalized.periods[0]?.start;
  if (firstDay === undefined) return 0;

  let longest = 0;
  let run = 0;
  for (const { status } of statusesBetween(normalized, firstDay, today, today)) {
    if (status === 'completed') {
      run++;
      longest = Math.max(longest, run);
    } else if (status === 'missed') {
      run = 0;
    }
  }
  return longest;
}
