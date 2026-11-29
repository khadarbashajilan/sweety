/**
 * @file Line chart of the selected month's readings, one line per slot, with a switch to a table view.
 */

import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SLOTS, type Slot } from '../constants/slots';
import type { Reading } from '../types';
import { formatDate } from '../utils/dates';
import EmptyState from './EmptyState';

/** Slots in display order, each with its fixed colour. */
const SERIES = (Object.keys(SLOTS) as Slot[]).map((slot, index) => ({
  slot,
  label: SLOTS[slot],
  color: `var(--series-${index + 1})`,
}));

/** One date and the value recorded in each slot, if any. */
type Day = { date: string } & Partial<Record<Slot, number>>;

/** Every day of the range, so that days without readings show as gaps. */
function toDays(readings: Reading[], from: string, to: string): Day[] {
  const days: Day[] = [];

  for (const day = new Date(`${from}T00:00:00Z`); ; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10);
    if (date > to) return days;

    const entry: Day = { date };
    for (const reading of readings) {
      if (reading.date === date) entry[reading.slot] = reading.value;
    }
    days.push(entry);
  }
}

/** The values of the day under the pointer. */
function DayTooltip({ day }: { day?: Day }) {
  if (!day) return null;

  return (
    <div className="chart-tooltip">
      <strong>{formatDate(day.date)}</strong>
      {SERIES.filter(({ slot }) => day[slot] !== undefined).map(({ slot, label, color }) => (
        <span key={slot}>
          <i style={{ background: color }} aria-hidden="true" />
          {label}: {day[slot]} mg/dl
        </span>
      ))}
    </div>
  );
}

interface Props {
  readings: Reading[];
  from: string;
  to: string;
}

/** Average of one slot over the range, or null if it has no readings. */
function slotAverage(readings: Reading[], slot: Slot): string | null {
  const values = readings
    .filter((reading) => reading.slot === slot)
    .map((reading) => reading.value);
  if (values.length === 0) return null;
  return (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1);
}

/** The weekday of a 'YYYY-MM-DD' date, such as 'Sun'. */
const weekday = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );

/** The same numbers as the chart, newest day first. */
function DayTable({ days }: { days: Day[] }) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Readings table">
      <table>
        <thead>
          <tr>
            <th scope="col">Date</th>
            {SERIES.map(({ slot, label, color }) => (
              <th scope="col" key={slot}>
                <i style={{ background: color }} aria-hidden="true" />
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...days].reverse().map((day) => (
            <tr key={day.date}>
              <th scope="row">
                {formatDate(day.date)}
                <small>{weekday(day.date)}</small>
              </th>
              {SERIES.map(({ slot }) => (
                <td key={slot}>{day[slot] ?? <span className="missing">-</span>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The month as a chart or as a table, chosen with a switch. */
export default function TrendChart({ readings, from, to }: Props) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [hidden, setHidden] = useState<Slot[]>([]);
  const days = toDays(readings, from, to);
  const axis = { tick: { fill: 'var(--muted)', fontSize: 12 }, tickLine: false };

  /** Shows or hides one line, keeping at least one on screen. */
  const toggle = (slot: Slot) =>
    setHidden((current) => {
      if (current.includes(slot)) return current.filter((item) => item !== slot);
      return current.length < SERIES.length - 1 ? [...current, slot] : current;
    });

  return (
    <section className="panel trend" aria-label="Month trend">
      <div className="trend-head">
        <div>
          <h2>Month trend</h2>
          <p className="range">
            {formatDate(from)} to {formatDate(to)}, in mg/dl
          </p>
        </div>
        {readings.length > 0 && (
          <div className="segmented" role="group" aria-label="View">
            {(['chart', 'table'] as const).map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={view === option}
                onClick={() => setView(option)}
              >
                {option === 'chart' ? 'Chart' : 'Table'}
              </button>
            ))}
          </div>
        )}
      </div>

      {readings.length === 0 ? (
        <EmptyState message="No readings in this period." />
      ) : view === 'table' ? (
        <DayTable days={days} />
      ) : (
        <>
          <div
            className="slot-tiles"
            role="group"
            aria-label="Average by slot; select to show or hide"
          >
            {SERIES.map(({ slot, label, color }) => (
              <button
                type="button"
                key={slot}
                aria-pressed={!hidden.includes(slot)}
                onClick={() => toggle(slot)}
              >
                <span>
                  <i style={{ background: color }} aria-hidden="true" />
                  {label}
                </span>
                <strong>{slotAverage(readings, slot) ?? '-'}</strong>
                <small>average</small>
              </button>
            ))}
          </div>

          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="0" vertical={false} />
              <XAxis
                {...axis}
                dataKey="date"
                tickFormatter={(date: string) => String(Number(date.slice(8)))}
                axisLine={false}
              />
              <YAxis {...axis} axisLine={false} domain={['auto', 'auto']} />
              <Tooltip
                cursor={{ stroke: 'var(--line-strong)' }}
                content={({ active, label }) =>
                  active ? <DayTooltip day={days.find((day) => day.date === label)} /> : null
                }
              />
              {SERIES.map(({ slot, label, color }) => (
                <Line
                  key={slot}
                  type="monotone"
                  hide={hidden.includes(slot)}
                  dataKey={slot}
                  name={label}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 2, fill: color, strokeWidth: 0 }}
                  activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </>
      )}
    </section>
  );
}
