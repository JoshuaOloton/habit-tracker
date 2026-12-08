import { normalizeHistory } from './history';
import { statusesBetween } from './status';
import type { Comeback, ComebackSummary, HabitHistory, LocalDate } from './types';

const MIN_MISSED_FOR_COMEBACK = 2;

/**
 * A comeback is a completion right after 2+ consecutive missed active days.
 * Inactive (archived) days are skipped, like in streaks: they don't add to
 * the missed run and don't reset it.
 * Misses before the first-ever completion don't count: a slow start isn't a comeback.
 */
export function comebacks(history: HabitHistory, today: LocalDate): ComebackSummary {
  const normalized = normalizeHistory(history);
  const firstDay = normalized.periods[0]?.start;
  const items: Comeback[] = [];

  if (firstDay !== undefined) {
    let missedRun = 0;
    let hasCompleted = false;
    for (const { date, status } of statusesBetween(normalized, firstDay, today, today)) {
      if (status === 'missed') {
        if (hasCompleted) missedRun++;
      } else if (status === 'completed') {
        if (missedRun >= MIN_MISSED_FOR_COMEBACK) items.push({ date, missedBefore: missedRun });
        missedRun = 0;
        hasCompleted = true;
      }
    }
  }

  const totalMissed = items.reduce((sum, c) => sum + c.missedBefore, 0);
  return {
    items,
    count: items.length,
    averageGap: items.length > 0 ? totalMissed / items.length : null,
  };
}
