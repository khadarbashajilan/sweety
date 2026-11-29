/**
 * @file Central error handling: every error leaves as { error: { message, field } }.
 */

import type { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/AppError';

/** Converts a recognised error to an AppError, or returns null if it is unexpected. */
function toAppError(error: unknown): AppError | null {
  if (error instanceof AppError) return error;

  const { code, constraint, type } = (error ?? {}) as Record<string, unknown>;

  if (code === '23505' && constraint === 'users_email_key') {
    return new AppError(409, 'An account with this email already exists.', 'email');
  }
  if (type === 'entity.parse.failed') {
    return new AppError(400, 'Invalid request body.');
  }
  return null;
}

/**
 * Sends the error response. Unexpected errors are logged and shown as a generic 500.
 * Express recognises an error handler by its four parameters, so _next must stay.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = toAppError(error);

  if (!known) console.error(error);

  const { status, message, field } = known ?? new AppError(500, 'Something went wrong.');
  res.status(status).json({ error: { message, field } });
};
