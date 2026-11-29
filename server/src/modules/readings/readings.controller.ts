import type { Request, Response } from 'express';
import { parse } from '../../middleware/validate';
import { AppError } from '../../utils/AppError';
import { listQuerySchema } from './readings.schema';
import * as readingsService from './readings.service';

// Ids are positive 32-bit integers; anything else cannot exist.
function readingId(req: Request): number {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new AppError(404, 'Reading not found.');
  }
  return id;
}

export async function list(req: Request, res: Response) {
  const query = parse(listQuerySchema, req.query);
  const userId = req.user!.id;

  const readings =
    'date' in query
      ? await readingsService.listByDate(userId, query.date)
      : await readingsService.listByRange(userId, query.from, query.to);

  res.json({ readings });
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await readingsService.create(req.user!.id, req.body));
}

export async function update(req: Request, res: Response) {
  res.json(await readingsService.update(req.user!.id, readingId(req), req.body));
}

export async function remove(req: Request, res: Response) {
  await readingsService.remove(req.user!.id, readingId(req));
  res.status(204).end();
}
