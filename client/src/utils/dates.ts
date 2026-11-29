/**
 * @file Date helpers. Dates are 'YYYY-MM-DD' strings, which also compare correctly as text.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Today's date in VITE_APP_TZ, matching the server's APP_TZ. */
export function todayInAppTz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: import.meta.env.VITE_APP_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** True for a real calendar date written as 'YYYY-MM-DD', from 1900 onwards. */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01') return false;

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Formats '2026-10-15' as '15 Oct 2026'. */
export function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
