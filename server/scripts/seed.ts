/**
 * @file Seed script, run with npm run seed. Recreates the demo account with readings
 * from the 1st of last month up to today. Safe to run repeatedly.
 */

import bcrypt from 'bcryptjs';
import { SLOT_KEYS, type Slot } from '../src/constants/slots';
import { pool } from '../src/db/pool';
import { previousMonthRange, todayInAppTz } from '../src/utils/dates';

const DEMO = { name: 'Demo User', email: 'demo@sweety.app', password: 'Demo@1234' };

/** Typical mg/dl range for each slot. */
const RANGES: Record<Slot, [number, number]> = {
  fasting: [80, 130],
  after_breakfast: [110, 200],
  after_lunch: [120, 220],
  after_dinner: [110, 210],
};

/** A few unusual readings, keyed by "day number:slot". */
const OUTLIERS: Record<string, number> = {
  '4:after_lunch': 320,
  '17:fasting': 58,
  '30:after_dinner': 285,
};

/** Random whole number from min to max, inclusive. */
const randomBetween = (min: number, max: number) =>
  min + Math.floor(Math.random() * (max - min + 1));

/** Every date from one day to another, inclusive. */
function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];

  for (const day = new Date(`${from}T00:00:00Z`); ; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10);
    if (date > to) return dates;
    dates.push(date);
  }
}

/** Leaves some days with fewer than 4 readings. */
function isMissed(dayNumber: number, slot: Slot): boolean {
  if (dayNumber % 11 === 10) return slot === 'after_breakfast' || slot === 'after_lunch';
  return dayNumber % 7 === 6 && slot === 'after_dinner';
}

/** Replaces the demo user and their readings in one transaction. */
async function seed() {
  const today = todayInAppTz();
  const dates = datesBetween(previousMonthRange(today).from, today);
  const passwordHash = await bcrypt.hash(DEMO.password, 10);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    // Deleting the user also deletes their readings.
    await client.query('DELETE FROM users WHERE email = $1', [DEMO.email]);

    const { rows } = await client.query<{ id: number }>(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
      [DEMO.name, DEMO.email, passwordHash],
    );

    let count = 0;
    for (const [dayNumber, date] of dates.entries()) {
      for (const slot of SLOT_KEYS) {
        if (isMissed(dayNumber, slot)) continue;

        const value = OUTLIERS[`${dayNumber}:${slot}`] ?? randomBetween(...RANGES[slot]);
        await client.query(
          'INSERT INTO readings (user_id, reading_date, slot, value_mgdl) VALUES ($1, $2, $3, $4)',
          [rows[0].id, date, slot, value],
        );
        count++;
      }
    }

    await client.query('COMMIT');
    console.log(`Seeded ${count} readings from ${dates[0]} to ${today}.`);
    console.log(`Log in with ${DEMO.email} / ${DEMO.password}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
