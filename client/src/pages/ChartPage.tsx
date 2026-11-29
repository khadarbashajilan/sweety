/**
 * @file Chart page: the month's readings up to a chosen date, one line per slot.
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client';
import Skeleton from '../components/Skeleton';
import type { Reading } from '../types';
import { todayInAppTz } from '../utils/dates';
import { dateError } from '../utils/validateReading';

/** Loaded on demand: the charting library is large and only this page needs it. */
const TrendChart = lazy(() => import('../components/TrendChart'));

/** The outcome of the latest load. */
interface Loaded {
  date: string;
  readings: Reading[];
  error: string;
}

/** The chart screen. */
export default function ChartPage() {
  // picked is what the input shows; date is the last usable value of it.
  const [picked, setPicked] = useState(todayInAppTz);
  const [date, setDate] = useState(todayInAppTz);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const from = `${date.slice(0, 7)}-01`;

  useEffect(() => {
    let stale = false; // ignore a slow response for a date no longer shown

    api
      .get<{ readings: Reading[] }>('/readings', {
        params: { from: `${date.slice(0, 7)}-01`, to: date },
      })
      .then(({ data }) => {
        if (!stale) setLoaded({ date, readings: data.readings, error: '' });
      })
      .catch((failure) => {
        if (!stale) setLoaded({ date, readings: [], error: errorMessage(failure) });
      });

    return () => {
      stale = true;
    };
  }, [date]);

  /** Shows the month up to another date, if it is usable. */
  function showDate(next: string) {
    setPicked(next);
    if (!dateError(next)) setDate(next);
  }

  const pickedError = dateError(picked);

  return (
    <>
      <div className="page-head">
        <h1>Chart</h1>
        <div>
          <label className="date-filter">
            Month up to
            <input
              type="date"
              max={todayInAppTz()}
              value={picked}
              onChange={(event) => showDate(event.target.value)}
            />
          </label>
          {pickedError && (
            <p className="error" role="alert">
              {pickedError}
            </p>
          )}
        </div>
      </div>

      <div aria-live="polite">
        {loaded?.date !== date ? (
          <Skeleton rows={3} />
        ) : loaded.error ? (
          <p className="error" role="alert">
            {loaded.error}
          </p>
        ) : (
          <Suspense fallback={<Skeleton rows={3} />}>
            <TrendChart readings={loaded.readings} from={from} to={date} />
          </Suspense>
        )}
      </div>
    </>
  );
}
