import { todayInTimeZone, type LocalDate } from '@/domain';

/** The device's IANA timezone, e.g. "Africa/Lagos". M4 replaces this with the profile's timezone. */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** Today's calendar day for the user. This is where the app reads the clock; the engine never does. */
export function getToday(): LocalDate {
  return todayInTimeZone(new Date(), deviceTimeZone());
}

/** "Tuesday, December 8" for a LocalDate, in the device's language. */
export function formatDayLabel(date: LocalDate): string {
  // Format the day's UTC midnight in UTC, so the device timezone can't shift it to another day.
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}
