import { normalizeHistory } from './history';
import { statusesBetween } from './status';
import type { CompletionRate, DateRange, HabitHistory, LocalDate } from './types';

/**
 * Completed active days ÷ elapsed active days in the range (both ends inclusive).
 * Only completed and missed days count. That excludes inactive days, future days,
 * and today while it's pending, so today joins the denominator only once completed.
 */
export function completionRate(history: HabitHistory, range: DateRange, today: LocalDate): CompletionRate {
  const normalized = normalizeHistory(history);
  // Clamp to today: nothing after today has elapsed. If start ends up after end,
  // statusesBetween returns no days and the rate is null.
  const end = range.end < today ? range.end : today;

  let completed = 0;
  let total = 0;
  for (const { status } of statusesBetween(normalized, range.start, end, today)) {
    if (status === 'completed') {
      completed++;
      total++;
    } else if (status === 'missed') {
      total++;
    }
  }

  return { completed, total, rate: total > 0 ? completed / total : null };
}
