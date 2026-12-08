import { eachDay } from './dates';
import { isScheduledDay, normalizeHistory, type NormalizedHistory } from './history';
import type { DayStatus, GridDay, HabitHistory, LocalDate } from './types';

/**
 * Status of one day for an already-normalized history. The order of checks matters:
 * 1. Outside every active period → inactive (even a future day of an archived habit).
 * 2. After today → future (a completion there is ignored).
 * 3. Completed, else today → pending, else → missed. So today is never missed.
 */
export function statusOn(date: LocalDate, history: NormalizedHistory, today: LocalDate): DayStatus {
  if (!isScheduledDay(date, history)) return 'inactive';
  if (date > today) return 'future';
  if (history.completions.has(date)) return 'completed';
  return date === today ? 'pending' : 'missed';
}

export function dayStatus(date: LocalDate, history: HabitHistory, today: LocalDate): DayStatus {
  return statusOn(date, normalizeHistory(history), today);
}

/** Status of every day from `start` to `end` inclusive. Shared by the metrics. */
export function statusesBetween(
  history: NormalizedHistory,
  start: LocalDate,
  end: LocalDate,
  today: LocalDate,
): GridDay[] {
  return eachDay(start, end).map((date) => ({ date, status: statusOn(date, history, today) }));
}
