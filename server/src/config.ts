/**
 * @file Loads and validates environment variables. The process stops at startup if one is missing.
 */

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const required = z.string({ error: 'is required' }).min(1, 'is required');

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: required,
  JWT_SECRET: required,
  JWT_EXPIRES_IN: required,
  APP_TZ: required,
  CLIENT_ORIGIN: required,
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const problems = result.error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`);
  throw new Error(`Invalid environment: ${problems.join(', ')}. See server/.env.example.`);
}

/** Validated settings, used instead of reading process.env directly. */
export const config = result.data;
