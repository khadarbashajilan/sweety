/**
 * @file Types shared across the client, matching the API responses.
 */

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
