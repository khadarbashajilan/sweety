/**
 * @file Input rules for readings: rules 1 to 5, reported in that order.
 */

import { z } from 'zod';
import { SLOT_KEYS } from '../../constants/slots';
import { isFuture, isValidIsoDate } from '../../utils/dates';

const valueRequired = 'Please enter a glucose value.';
const valueRange = 'Value must be between 40 and 600 mg/dl.';
const invalidDate = 'Please enter a valid date.';
const futureDate = 'Date cannot be in the future.';
const invalidSlot = 'Please choose a valid time slot.';

/** Rules 1 and 2. A string of digits such as "120" is accepted. */
const value = z.unknown().transform((raw, ctx) => {
  const text = typeof raw === 'string' ? raw.trim() : raw;

  if (text === undefined || text === null || text === '') {
    ctx.addIssue({ code: 'custom', message: valueRequired });
    return z.NEVER;
  }

  const isNumeric = typeof text === 'number' || (typeof text === 'string' && /^\d+$/.test(text));
  const number = Number(text);

  if (!isNumeric || !Number.isInteger(number) || number < 40 || number > 600) {
    ctx.addIssue({ code: 'custom', message: valueRange });
    return z.NEVER;
  }
  return number;
});

const date = z.string({ error: invalidDate }).refine(isValidIsoDate, invalidDate);

/** Rules 3 and 4: a valid date that is not after today. Also used by the reports. */
export const notFutureDate = z
  .string({ error: invalidDate })
  .refine(isValidIsoDate, { error: invalidDate, abort: true })
  .refine((day) => !isFuture(day), futureDate);

/** Body of POST and PUT. The key order is the order in which the rules are reported. */
export const readingSchema = z.object(
  {
    value,
    date: notFutureDate,
    slot: z.enum(SLOT_KEYS, { error: invalidSlot }),
  },
  { error: 'Invalid request body.' },
);

/** Query of GET /api/readings: either ?date= or ?from=&to= */
export const listQuerySchema = z.union(
  [z.object({ date }), z.object({ from: date, to: date })],
  { error: invalidDate },
);

export type ReadingInput = z.infer<typeof readingSchema>;
