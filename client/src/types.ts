/**
 * @file Types shared across the client, matching the API responses.
 */

import type { Slot } from './constants/slots';

/** A user as returned by the API (never includes the password hash). */
export interface User {
  id: number;
  name: string;
  email: string;
}

/** The logged-in user and their token. */
export interface Session {
  user: User;
  token: string;
}

/** A glucose reading as returned by the API. */
export interface Reading {
  id: number;
  date: string; // YYYY-MM-DD
  slot: Slot;
  slotLabel: string;
  value: number;
}

/** Figures for a date range. highest, lowest and average are null when count is 0. */
export interface Report {
  from: string;
  to: string;
  count: number;
  highest: number | null;
  lowest: number | null;
  average: number | null;
}

/** The daily report also lists that day's readings. */
export interface DailyReport extends Report {
  readings: Pick<Reading, 'id' | 'slot' | 'slotLabel' | 'value'>[];
}
