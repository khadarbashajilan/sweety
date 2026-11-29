/**
 * @file The four daily reading slots. Must match server/src/constants/slots.ts.
 */

/** Slot key to label, listed in display order. */
export const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
} as const;

/** A valid slot key. */
export type Slot = keyof typeof SLOTS;
