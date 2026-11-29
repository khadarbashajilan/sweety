/**
 * @file Vite build and dev server settings.
 */

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // The API allows this origin only, so fail instead of moving to another port.
  server: { port: 5173, strictPort: true },
});
