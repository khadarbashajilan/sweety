/**
 * @file HTTP handlers for the auth endpoints.
 */

import type { Request, Response } from 'express';
import * as authService from './auth.service';

/** POST /api/auth/register */
export async function register(req: Request, res: Response) {
  res.status(201).json(await authService.register(req.body));
}

/** POST /api/auth/login */
export async function login(req: Request, res: Response) {
  res.json(await authService.login(req.body));
}

/** GET /api/auth/me */
export async function me(req: Request, res: Response) {
  res.json({ user: await authService.getUser(req.user!.id) });
}
