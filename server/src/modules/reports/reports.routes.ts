/**
 * @file Routes mounted at /api/reports. All of them require a logged-in user.
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import * as reportsController from './reports.controller';

export const reportsRoutes = Router();

reportsRoutes.use(requireAuth);

reportsRoutes.get('/daily', reportsController.daily);
reportsRoutes.get('/month-to-date', reportsController.monthToDate);
reportsRoutes.get('/monthly', reportsController.monthly);
