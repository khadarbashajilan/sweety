/**
 * @file Routes mounted at /api/readings. All of them require a logged-in user.
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import * as readingsController from './readings.controller';
import { readingSchema } from './readings.schema';

export const readingsRoutes = Router();

readingsRoutes.use(requireAuth);

readingsRoutes.get('/', readingsController.list);
readingsRoutes.post('/', validateBody(readingSchema), readingsController.create);
readingsRoutes.put('/:id', validateBody(readingSchema), readingsController.update);
readingsRoutes.delete('/:id', readingsController.remove);
