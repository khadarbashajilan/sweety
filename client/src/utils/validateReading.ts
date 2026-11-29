/**
 * @file Client copy of validation rules 1 to 5. The messages match the server exactly.
 * Rules 6 and 7 depend on saved data, so only the server checks them.
 */

import { SLOTS } from '../constants/slots';
import { isValidIsoDate, todayInAppTz } from './dates';

/** What the reading form holds, as typed. */
export interface ReadingDraft {
  value: string;
  date: string;
  slot: string;
}

/** A message and the field it belongs to (null for the form as a whole). */
export interface FieldError {
  field: string | null;
  message: string;
}

/** The message for a date that cannot be used, or null. */
export function dateError(date: string): string | null {
  if (!isValidIsoDate(date)) return 'Please enter a valid date.';
  if (date > todayInAppTz()) return 'Date cannot be in the future.';
  return null;
}

/** The first failing rule, or null if rules 1 to 5 pass. */
export function validateReading({ value, date, slot }: ReadingDraft): FieldError | null {
  const text = value.trim();

  if (!text) return { field: 'value', message: 'Please enter a glucose value.' };

  if (!/^\d+$/.test(text) || Number(text) < 40 || Number(text) > 600) {
    return { field: 'value', message: 'Value must be between 40 and 600 mg/dl.' };
  }

  const badDate = dateError(date);
  if (badDate) return { field: 'date', message: badDate };

  if (!Object.hasOwn(SLOTS, slot)) {
    return { field: 'slot', message: 'Please choose a valid time slot.' };
  }
  return null;
}
