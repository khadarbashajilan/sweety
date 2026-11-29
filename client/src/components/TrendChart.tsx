/**
 * @file Line chart of the selected month's readings, one line per slot, with a table view.
 */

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

/** Legend, chart and the same numbers as a table. */
export default function TrendChart({ readings, from, to }: Props) {
  const days = toDays(readings, from, to);
  const axis = { tick: { fill: 'var(--muted)', fontSize: 12 }, tickLine: false };

  return (
    <section className="panel trend" aria-label="Month trend">
      <h2>Month trend</h2>
      <p className="range">
        {formatDate(from)} to {formatDate(to)}, in mg/dl
      </p>

      {readings.length === 0 ? (
        <EmptyState message="No readings in this period." />
      ) : (
        <>
          <ul className="legend">
            {SERIES.map(({ slot, label, color }) => (
              <li key={slot}>
                <i style={{ background: color }} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis
                {...axis}
                dataKey="date"
                tickFormatter={(date: string) => String(Number(date.slice(8)))}
                axisLine={{ stroke: 'var(--line-strong)' }}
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
                  dataKey={slot}
                  name={label}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: color, strokeWidth: 0 }}
                  activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>

          <details>
            <summary>View as table</summary>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    {SERIES.map(({ slot, label }) => (
                      <th scope="col" key={slot}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {days.map((day) => (
                    <tr key={day.date}>
                      <th scope="row">{formatDate(day.date)}</th>
                      {SERIES.map(({ slot }) => (
                        <td key={slot}>{day[slot] ?? '-'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}
