/** A calendar day as an ISO local-date string: "YYYY-MM-DD". */
export type LocalDate = string;

/** A span in which the habit is tracked. `end` is inclusive; `null` means still active. */
export type ActivePeriod = { start: LocalDate; end: LocalDate | null };

export type HabitHistory = {
  /** Built from creation / archive / unarchive events. */
  activePeriods: ActivePeriod[];
  /** May be unsorted and contain duplicates. */
  completions: LocalDate[];
};

export type DayStatus = 'completed' | 'missed' | 'pending' | 'future' | 'inactive';

/** Inclusive on both ends. */
export type DateRange = { start: LocalDate; end: LocalDate };

export type Comeback = { date: LocalDate; missedBefore: number };

export type ComebackSummary = {
  items: Comeback[];
  count: number;
  /** Mean of `missedBefore` across comebacks; null when there are none. */
  averageGap: number | null;
};

export type CompletionRate = {
  completed: number;
  total: number;
  /** completed / total; null when total is 0 (so the UI never sees NaN). */
  rate: number | null;
};

export type IgnoredCompletion = { date: LocalDate; reason: 'inactive' | 'future' };

export type HistoryValidation = {
  ignoredCompletions: IgnoredCompletion[];
  /** Periods whose end is before their start. They are ignored by every metric. */
  invalidPeriods: ActivePeriod[];
};

export type GridDay = { date: LocalDate; status: DayStatus };
