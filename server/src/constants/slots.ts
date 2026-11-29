// Listed in display order.
export const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
} as const;

export type Slot = keyof typeof SLOTS;

export const SLOT_KEYS = Object.keys(SLOTS) as [Slot, ...Slot[]];
