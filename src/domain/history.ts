import { addDays, assertLocalDate } from './dates';
import type { ActivePeriod, HabitHistory, LocalDate } from './types';

// Note: ISO "YYYY-MM-DD" strings sort lexicographically in date order, so
// comparing them with < and > is a correct (and cheap) date comparison.

/** A history cleaned up once, so every metric can query it cheaply. */
export type NormalizedHistory = {
  /** Sorted by start, non-overlapping, non-adjacent, invalid periods removed. */
  periods: ActivePeriod[];
  completions: Set<LocalDate>;
};

export function isValidPeriod(p: ActivePeriod): boolean {
  return p.end === null || p.start <= p.end;
}

/** Later of two period ends, where null means "open-ended". */
function laterEnd(a: LocalDate | null, b: LocalDate | null): LocalDate | null {
  if (a === null || b === null) return null;
  return a > b ? a : b;
}

/** Throws on malformed date strings (a programmer error, not a data issue). */
export function normalizeHistory(history: HabitHistory): NormalizedHistory {
  for (const p of history.activePeriods) {
    assertLocalDate(p.start);
    if (p.end !== null) assertLocalDate(p.end);
  }
  history.completions.forEach(assertLocalDate);

  const sorted = history.activePeriods
    .filter(isValidPeriod)
    .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

  // Merge periods that overlap or touch (e.g. Mar 1-5 and Mar 6-9 become Mar 1-9),
  // so each active day belongs to exactly one period.
  const periods: ActivePeriod[] = [];
  for (const p of sorted) {
    const last = periods[periods.length - 1];
    if (last && (last.end === null || p.start <= addDays(last.end, 1))) {
      last.end = laterEnd(last.end, p.end);
    } else {
      periods.push({ ...p });
    }
  }

  return { periods, completions: new Set(history.completions) };
}

/** Archived = the most recent active period has ended. No periods at all is not archived. */
export function isArchived(history: HabitHistory): boolean {
  const { periods } = normalizeHistory(history);
  const latest = periods[periods.length - 1];
  return latest !== undefined && latest.end !== null;
}

/**
 * Is `date` a day the habit is expected to be done?
 * v1 has daily habits only, so that means "inside an active period".
 * Future schedule types (specific weekdays, N per week) plug in here.
 */
export function isScheduledDay(date: LocalDate, history: NormalizedHistory): boolean {
  return history.periods.some((p) => p.start <= date && (p.end === null || date <= p.end));
}
