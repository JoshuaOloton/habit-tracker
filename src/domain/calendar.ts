import { addDays, daysInMonth } from './dates';
import { normalizeHistory } from './history';
import { statusesBetween } from './status';
import type { GridDay, HabitHistory, LocalDate } from './types';

const pad = (n: number, width: number) => String(n).padStart(width, '0');

/**
 * Status for every day of a month, for the calendar UI. `month` is 1-12.
 * Returns only the month's own days; aligning to weekdays is the UI's job.
 */
export function monthGrid(history: HabitHistory, year: number, month: number, today: LocalDate): GridDay[] {
  const lastDay = daysInMonth(year, month); // throws for a month outside 1-12
  const prefix = `${pad(year, 4)}-${pad(month, 2)}`;
  return statusesBetween(normalizeHistory(history), `${prefix}-01`, `${prefix}-${pad(lastDay, 2)}`, today);
}

/**
 * The edit window: only today and yesterday can be marked or unmarked.
 * This is a date check only; the UI also checks the day isn't inactive.
 */
export function canEdit(date: LocalDate, today: LocalDate): boolean {
  return date === today || date === addDays(today, -1);
}
