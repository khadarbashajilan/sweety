/**
 * @file Database migration script, run with npm run migrate.
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pool } from '../src/db/pool';

const migrationsDir = path.join(__dirname, '../src/db/migrations');

/** Runs every .sql file in name order. The files are safe to run again. */
async function migrate() {
  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();

  for (const file of files) {
    await pool.query(await readFile(path.join(migrationsDir, file), 'utf8'));
    console.log(`Applied ${file}`);
  }
}

migrate()
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
