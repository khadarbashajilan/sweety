/**
 * @file Keeps the session in localStorage so a page reload stays logged in.
 */

import type { Session } from '../types';

const KEY = 'sweety.session';

/** The saved session, or null if there is none or it cannot be read. */
export function loadSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

/** Saves the session after login or registration. */
export function saveSession(session: Session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

/** Removes the saved session. */
export function clearSession() {
  localStorage.removeItem(KEY);
}
