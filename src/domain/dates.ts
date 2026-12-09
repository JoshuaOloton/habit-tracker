import type { LocalDate } from './types';

// All day arithmetic happens on UTC midnights. A UTC day is always exactly
// 24h (no DST), so "add N days" is plain millisecond math and can never land
// on the wrong calendar day because of the device's local timezone.
const DAY_MS = 86_400_000;
const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function fromUtcMs(ms: number): LocalDate {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Returns the UTC-midnight timestamp for a LocalDate, or null if it isn't a real day. */
function parseToUtcMs(date: string): number | null {
  const match = LOCAL_DATE_PATTERN.exec(date);
  if (!match) return null;
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // Date.UTC silently rolls impossible days over (Feb 30 -> Mar 2), so
  // round-trip the value and reject anything that comes back different.
  return fromUtcMs(ms) === date ? ms : null;
}

function toUtcMs(date: LocalDate): number {
  const ms = parseToUtcMs(date);
  if (ms === null) throw new Error(`Invalid LocalDate: "${date}" (expected a real day as YYYY-MM-DD)`);
  return ms;
}

export function isValidLocalDate(value: string): boolean {
  return parseToUtcMs(value) !== null;
}

/** Throws if `value` is not a real "YYYY-MM-DD" day. */
export function assertLocalDate(value: string): asserts value is LocalDate {
  toUtcMs(value);
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function diffDays(from: LocalDate, to: LocalDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS);
}

/** `month` is 1-12. */
export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error(`Invalid month: ${month} (expected 1-12)`);
  }
  // Day 0 of the next month is the last day of this one.
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 0 = Sunday … 6 = Saturday (same numbering as JavaScript's getDay). */
export function dayOfWeek(date: LocalDate): number {
  return new Date(toUtcMs(date)).getUTCDay();
}

/** Moves a (year, month 1-12) pair by `delta` months, crossing years as needed. */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  // Count months from year 0 so the carry into the year is a single division.
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** Every day from `start` to `end`, both inclusive. Empty if start is after end. */
export function eachDay(start: LocalDate, end: LocalDate): LocalDate[] {
  const days: LocalDate[] = [];
  const endMs = toUtcMs(end);
  for (let ms = toUtcMs(start); ms <= endMs; ms += DAY_MS) {
    days.push(fromUtcMs(ms));
  }
  return days;
}

/**
 * The calendar day it is at `instant` in an IANA timezone (e.g. "Africa/Lagos").
 * The caller passes the instant (usually `new Date()`), so the engine never reads the clock.
 */
export function todayInTimeZone(instant: Date, timeZone: string): LocalDate {
  // formatToParts gives us the numbers without depending on any locale's
  // date layout (e.g. "3/1/2026" vs "01/03/2026").
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
