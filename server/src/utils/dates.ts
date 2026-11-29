/**
 * @file Date helpers. Dates are handled as 'YYYY-MM-DD' strings, which also compare correctly as text.
 */

import { config } from '../config';

/** Today's date in APP_TZ, as 'YYYY-MM-DD'. */
export function todayInAppTz(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: config.APP_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** True for a real calendar date written as 'YYYY-MM-DD', from 1900 onwards. */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01') return false;

  // Rejects dates such as 2026-02-30, which would roll over to March.
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** True if the date is after today in APP_TZ. */
export function isFuture(value: string): boolean {
  return value > todayInAppTz();
}

/** From the 1st of the date's month up to the date itself. */
export function monthToDateRange(date: string) {
  return { from: `${date.slice(0, 7)}-01`, to: date };
}

/** The whole calendar month before the date's month. */
export function previousMonthRange(date: string) {
  const day = new Date(`${date.slice(0, 7)}-01T00:00:00Z`);
  day.setUTCDate(0); // day 0 is the last day of the previous month

  const to = day.toISOString().slice(0, 10);
  return { from: `${to.slice(0, 7)}-01`, to };
}
