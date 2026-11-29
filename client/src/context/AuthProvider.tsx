/**
 * @file Holds the logged-in user and shares it with the app.
 */

import { useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { clearSession, loadSession, saveSession } from '../api/session';
import type { Session } from '../types';
import { AuthContext } from './auth';

/** Provides the auth state and actions to everything inside it. */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(() => loadSession()?.user ?? null);

  /** Calls login or register, then saves the returned session. */
  async function start(path: string, body: object) {
    const { data } = await api.post<Session>(path, body);
    saveSession(data);
    setUser(data.user);
  }

  const auth = {
    user,
    login: (email: string, password: string) => start('/auth/login', { email, password }),
    register: (name: string, email: string, password: string) =>
      start('/auth/register', { name, email, password }),
    logout: () => {
      clearSession();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
