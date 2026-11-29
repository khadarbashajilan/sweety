/**
 * @file Axios instance for the API: adds the token and handles expired sessions.
 */

import axios from 'axios';
import { clearSession, loadSession } from './session';

/** HTTP client used for every API call. */
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = loadSession()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  // A 401 from login means wrong credentials, which the form shows itself.
  const isLogin = error.config?.url === '/auth/login';

  if (error.response?.status === 401 && !isLogin) {
    clearSession();
    window.location.assign('/login');
  }
  return Promise.reject(error);
});

/** The server's error message, or a fallback when the server could not be reached. */
export function errorMessage(error: unknown): string {
  const message = axios.isAxiosError(error) ? error.response?.data?.error?.message : undefined;
  return message ?? 'Could not reach the server. Please try again.';
}
