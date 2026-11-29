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

/** True for a real calendar date written as 'YYYY-MM-DD'. */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;

  // Rejects dates such as 2026-02-30, which would roll over to March.
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** True if the date is after today in APP_TZ. */
export function isFuture(value: string): boolean {
  return value > todayInAppTz();
}
