/**
 * @file Entry point: starts the API on the configured port.
 */

import { app } from './app';
import { config } from './config';

app.listen(config.PORT, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${config.PORT}`);
});
