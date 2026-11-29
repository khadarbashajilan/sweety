/**
 * @file Report calculations. Figures are computed from the readings table on each request.
 */

import { pool } from '../../db/pool';
import { monthToDateRange, previousMonthRange } from '../../utils/dates';
import { listByDate } from '../readings/readings.service';

interface SummaryRow {
  count: number;
  highest: number | null;
  lowest: number | null;
  average: string | null; // pg returns NUMERIC as a string
}

/** Count, highest, lowest and average (1 decimal) of one user's readings in a range. */
async function getSummary(userId: number, from: string, to: string) {
  const { rows } = await pool.query<SummaryRow>(
    `SELECT COUNT(*)::int AS count,
            MAX(value_mgdl) AS highest,
            MIN(value_mgdl) AS lowest,
            ROUND(AVG(value_mgdl)::numeric, 1) AS average
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to],
  );
  const { count, highest, lowest, average } = rows[0];

  return {
    from,
    to,
    count,
    highest,
    lowest,
    average: average === null ? null : Number(average),
  };
}

/** One day's summary, plus its readings in slot order. */
export async function daily(userId: number, date: string) {
  const [summary, readings] = await Promise.all([
    getSummary(userId, date, date),
    listByDate(userId, date),
  ]);

  return {
    ...summary,
    readings: readings.map(({ id, slot, slotLabel, value }) => ({ id, slot, slotLabel, value })),
  };
}

/** Summary from the 1st of the month up to the date. */
export function monthToDate(userId: number, date: string) {
  const { from, to } = monthToDateRange(date);
  return getSummary(userId, from, to);
}

/** Summary of the whole previous month. */
export function monthly(userId: number, date: string) {
  const { from, to } = previousMonthRange(date);
  return getSummary(userId, from, to);
}
