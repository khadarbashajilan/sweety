/**
 * @file Shared PostgreSQL connection pool.
 */

import { Pool, types } from 'pg';
import { config } from '../config';

/**
 * Keep DATE columns as 'YYYY-MM-DD' strings. By default pg builds a Date at
 * local midnight, which can shift the day when converted to another timezone.
 */
types.setTypeParser(types.builtins.DATE, (value: string) => value);

/** Connection pool used by every service. */
export const pool = new Pool({ connectionString: config.DATABASE_URL });
