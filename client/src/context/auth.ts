/**
 * @file Auth context and the hook for reading it.
 */

import { createContext, useContext } from 'react';
import type { User } from '../types';

/** What components can know and do about the current login. */
export interface Auth {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

/** Provided by AuthProvider. */
export const AuthContext = createContext<Auth | null>(null);

/** The current auth state. Must be used inside AuthProvider. */
export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
