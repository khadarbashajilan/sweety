/**
 * @file Readings logic and SQL, including rules 6 and 7. Every query is limited to the caller's user id.
 */

import type { PoolClient } from 'pg';
import { SLOT_KEYS, SLOTS, type Slot } from '../../constants/slots';
import { pool } from '../../db/pool';
import { AppError } from '../../utils/AppError';
import type { ReadingInput } from './readings.schema';

interface ReadingRow {
  id: number;
  reading_date: string;
  slot: Slot;
  value_mgdl: number;
}

const COLUMNS = 'id, reading_date, slot, value_mgdl';

/** Maps a database row to the API shape. */
const toReading = (row: ReadingRow) => ({
  id: row.id,
  date: row.reading_date,
  slot: row.slot,
  slotLabel: SLOTS[row.slot],
  value: row.value_mgdl,
});

/** 404 used when a reading is missing or belongs to someone else. */
const notFound = () => new AppError(404, 'Reading not found.');

/** Rule 7: the slot is already used on that date. */
const slotTaken = (slot: Slot) =>
  new AppError(409, `You already have an ${SLOTS[slot]} reading for this date.`, 'slot');

/** Readings from one date to another, inclusive, ordered by date and slot. */
export async function listByRange(userId: number, from: string, to: string) {
  const { rows } = await pool.query<ReadingRow>(
    `SELECT ${COLUMNS} FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, array_position($4::text[], slot::text)`,
    [userId, from, to, SLOT_KEYS],
  );
  return rows.map(toReading);
}

/** Readings for a single date, ordered by slot. */
export const listByDate = (userId: number, date: string) => listByRange(userId, date, date);

/** One page of readings, oldest first, optionally limited to a date range. */
export async function listPage(
  userId: number,
  { page, limit, from, to }: { page: number; limit: number; from?: string; to?: string },
) {
  const where = `user_id = $1
    AND ($2::date IS NULL OR reading_date >= $2)
    AND ($3::date IS NULL OR reading_date <= $3)`;
  const filter = [userId, from ?? null, to ?? null];

  const [counted, selected] = await Promise.all([
    pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`,
      filter,
    ),
    pool.query<ReadingRow>(
      `SELECT ${COLUMNS} FROM readings WHERE ${where}
       ORDER BY reading_date, array_position($4::text[], slot::text)
       LIMIT $5 OFFSET $6`,
      [...filter, SLOT_KEYS, limit, (page - 1) * limit],
    ),
  ]);
  const { total } = counted.rows[0];

  return {
    data: selected.rows.map(toReading),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

/** Rules 6 and 7. excludeId is the reading being edited (0 when creating). */
async function checkDayRules(
  client: PoolClient,
  userId: number,
  { date, slot }: ReadingInput,
  excludeId: number,
) {
  const { rows } = await client.query<{ slot: Slot }>(
    'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
    [userId, date, excludeId],
  );

  if (rows.length >= SLOT_KEYS.length) {
    throw new AppError(409, 'You can add only 4 readings per day.', 'date');
  }
  if (rows.some((row) => row.slot === slot)) throw slotTaken(slot);
}

/**
 * Runs a write in a transaction. If another request takes the slot first, the
 * unique constraint fails and is reported the same way as rule 7.
 */
async function inTransaction<T>(slot: Slot, work: (client: PoolClient) => Promise<T>) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    if ((error as { constraint?: string }).constraint === 'uq_reading_user_date_slot') {
      throw slotTaken(slot);
    }
    throw error;
  } finally {
    client.release();
  }
}

/** Adds a reading after checking the day rules. */
export function create(userId: number, input: ReadingInput) {
  return inTransaction(input.slot, async (client) => {
    await checkDayRules(client, userId, input, 0);

    const { rows } = await client.query<ReadingRow>(
      `INSERT INTO readings (user_id, reading_date, slot, value_mgdl)
       VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
      [userId, input.date, input.slot, input.value],
    );
    return toReading(rows[0]);
  });
}

/** Edits the caller's own reading, or responds 404. */
export function update(userId: number, id: number, input: ReadingInput) {
  return inTransaction(input.slot, async (client) => {
    const owned = await client.query(
      'SELECT 1 FROM readings WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [id, userId],
    );
    if (!owned.rowCount) throw notFound();

    await checkDayRules(client, userId, input, id);

    const { rows } = await client.query<ReadingRow>(
      `UPDATE readings
       SET reading_date = $3, slot = $4, value_mgdl = $5, updated_at = NOW()
       WHERE id = $1 AND user_id = $2 RETURNING ${COLUMNS}`,
      [id, userId, input.date, input.slot, input.value],
    );
    return toReading(rows[0]);
  });
}

/** Deletes the caller's own reading, or responds 404. */
export async function remove(userId: number, id: number) {
  const { rowCount } = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  if (!rowCount) throw notFound();
}
