import { isValidPeriod, normalizeHistory } from './history';
import { statusOn } from './status';
import type { HabitHistory, HistoryValidation, IgnoredCompletion, LocalDate } from './types';

/** Reports data the metrics silently ignore, so callers can log or surface it. */
export function validateHistory(history: HabitHistory, today: LocalDate): HistoryValidation {
  const normalized = normalizeHistory(history);
  const ignoredCompletions: IgnoredCompletion[] = [];

  for (const date of [...normalized.completions].sort()) {
    const status = statusOn(date, normalized, today);
    if (status === 'inactive' || status === 'future') {
      ignoredCompletions.push({ date, reason: status });
    }
  }

  return {
    ignoredCompletions,
    invalidPeriods: history.activePeriods.filter((p) => !isValidPeriod(p)),
  };
}
