/**
 * @file Input rules for the report endpoints.
 */

import { z } from 'zod';
import { notFutureDate } from '../readings/readings.schema';

/** Query of every report: ?date=YYYY-MM-DD, not in the future. */
export const reportQuerySchema = z.object({ date: notFutureDate });
