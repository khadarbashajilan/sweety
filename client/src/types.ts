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
