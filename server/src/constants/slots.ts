/**
 * @file The four daily reading slots. Keys are stored in the database; labels are shown to users.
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

/** Slot keys in display order. */
export const SLOT_KEYS = Object.keys(SLOTS) as [Slot, ...Slot[]];
