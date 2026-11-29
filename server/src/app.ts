import cors from 'cors';
import express from 'express';
import { config } from './config';

export const app = express();

app.use(cors({ origin: config.CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
