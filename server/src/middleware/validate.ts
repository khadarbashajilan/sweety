import type { RequestHandler } from 'express';
import type { z } from 'zod';
import { AppError } from '../utils/AppError';

// Returns the parsed data, or fails with the first problem.
export function parse<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    const [issue] = result.error.issues;
    throw new AppError(400, issue.message, issue.path.join('.') || null);
  }
  return result.data;
}

export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = parse(schema, req.body ?? {});
    next();
  };
}
