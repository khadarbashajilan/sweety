/**
 * @file Authentication middleware based on a Bearer JWT.
 */

import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AppError } from '../utils/AppError';

declare module 'express-serve-static-core' {
  interface Request {
    user?: { id: number };
  }
}

/** Sets req.user from a valid token, otherwise responds 401. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const unauthorized = new AppError(401, 'Please log in again.');

  if (scheme !== 'Bearer' || !token) throw unauthorized;

  try {
    const payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub) };
  } catch {
    throw unauthorized;
  }

  next();
};
