import type { RequestHandler } from 'express';
import type { z } from 'zod';
import { AppError } from '../utils/AppError';

// Replaces req.body with the parsed data, or fails with the first problem.
export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const [issue] = result.error.issues;
      throw new AppError(400, issue.message, issue.path.join('.') || null);
    }

    req.body = result.data;
    next();
  };
}
