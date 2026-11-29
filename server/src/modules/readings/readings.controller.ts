/**
 * @file HTTP handlers for the readings endpoints.
 */

import type { Request, Response } from 'express';
import { parse } from '../../middleware/validate';
import { AppError } from '../../utils/AppError';
import { listQuerySchema, pageQuerySchema } from './readings.schema';
import * as readingsService from './readings.service';

/** Reads :id. Anything but a positive 32-bit integer cannot exist, so it is a 404. */
function readingId(req: Request): number {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new AppError(404, 'Reading not found.');
  }
  return id;
}

/** GET /api/readings. With ?page or ?limit the result is paginated. */
export async function list(req: Request, res: Response) {
  const userId = req.user!.id;

  if (req.query.page !== undefined || req.query.limit !== undefined) {
    const { page, limit, date, from, to } = parse(pageQuerySchema, req.query);
    res.json(
      await readingsService.listPage(userId, {
        page,
        limit,
        from: date ?? from,
        to: date ?? to,
      }),
    );
    return;
  }

  const query = parse(listQuerySchema, req.query);

  const readings =
    'date' in query
      ? await readingsService.listByDate(userId, query.date)
      : await readingsService.listByRange(userId, query.from, query.to);

  res.json({ readings });
}

/** POST /api/readings */
export async function create(req: Request, res: Response) {
  res.status(201).json(await readingsService.create(req.user!.id, req.body));
}

/** PUT /api/readings/:id */
export async function update(req: Request, res: Response) {
  res.json(await readingsService.update(req.user!.id, readingId(req), req.body));
}

/** DELETE /api/readings/:id */
export async function remove(req: Request, res: Response) {
  await readingsService.remove(req.user!.id, readingId(req));
  res.status(204).end();
}
