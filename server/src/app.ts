/**
 * @file Express application: global middleware, routes and the error handler. Kept apart from server.ts so it holds no listening logic.
 */

import cors from 'cors';
import express from 'express';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './modules/auth/auth.routes';
import { readingsRoutes } from './modules/readings/readings.routes';
import { reportsRoutes } from './modules/reports/reports.routes';

export const app = express();

app.use(cors({ origin: config.CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/readings', readingsRoutes);
app.use('/api/reports', reportsRoutes);

app.use(errorHandler);
