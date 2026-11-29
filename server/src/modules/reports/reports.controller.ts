/**
 * @file HTTP handlers for the report endpoints.
 */

import type { Request, Response } from 'express';
import { parse } from '../../middleware/validate';
import { reportQuerySchema } from './reports.schema';
import * as reportsService from './reports.service';

/** Builds a handler that validates ?date= and returns the given report. */
function report(build: (userId: number, date: string) => Promise<unknown>) {
  return async (req: Request, res: Response) => {
    const { date } = parse(reportQuerySchema, req.query);
    res.json(await build(req.user!.id, date));
  };
}

/** GET /api/reports/daily */
export const daily = report(reportsService.daily);

/** GET /api/reports/month-to-date */
export const monthToDate = report(reportsService.monthToDate);

/** GET /api/reports/monthly */
export const monthly = report(reportsService.monthly);
