/**
 * @file Reports page: daily, month-to-date and monthly summaries for a chosen date.
 */

import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client';
import ReportCard from '../components/ReportCard';
import Skeleton from '../components/Skeleton';
import type { DailyReport, Report } from '../types';
import { todayInAppTz } from '../utils/dates';
import { dateError } from '../utils/validateReading';

/** The outcome of the latest load: either the three reports or an error. */
type Loaded = { date: string } & (
  { daily: DailyReport; monthToDate: Report; monthly: Report; error?: never } | { error: string }
);

/** Fetches all three reports for a date. */
async function fetchReports(date: string) {
  const get = <T,>(name: string) =>
    api.get<T>(`/reports/${name}`, { params: { date } }).then((response) => response.data);

  const [daily, monthToDate, monthly] = await Promise.all([
    get<DailyReport>('daily'),
    get<Report>('month-to-date'),
    get<Report>('monthly'),
  ]);
  return { daily, monthToDate, monthly };
}

/** The reports screen. */
export default function ReportsPage() {
  // picked is what the input shows; date is the last usable value of it.
  const [picked, setPicked] = useState(todayInAppTz);
  const [date, setDate] = useState(todayInAppTz);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    let stale = false; // ignore a slow response for a date no longer shown

    fetchReports(date)
      .then((reports) => {
        if (!stale) setLoaded({ date, ...reports });
      })
      .catch((failure) => {
        if (!stale) setLoaded({ date, error: errorMessage(failure) });
      });

    return () => {
      stale = true;
    };
  }, [date]);

  /** Shows the reports for another date, if it is usable. */
  function showDate(next: string) {
    setPicked(next);
    if (!dateError(next)) setDate(next);
  }

  const pickedError = dateError(picked);

  return (
    <>
      <div className="page-head">
        <h1>Reports</h1>
        <div>
          <label className="date-filter">
            Report date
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

      <div className="reports" aria-live="polite">
        {loaded?.date !== date ? (
          <Skeleton rows={3} />
        ) : loaded.error !== undefined ? (
          <p className="error" role="alert">
            {loaded.error}
          </p>
        ) : (
          <>
            <ReportCard title="Daily" report={loaded.daily}>
              <ul className="readings">
                {loaded.daily.readings.map((reading) => (
                  <li key={reading.id}>
                    <span>{reading.slotLabel}</span>
                    <strong>
                      {reading.value} <small>mg/dl</small>
                    </strong>
                  </li>
                ))}
              </ul>
            </ReportCard>
            <ReportCard title="Month-to-date" report={loaded.monthToDate} />
            <ReportCard title="Monthly" report={loaded.monthly} />
          </>
        )}
      </div>
    </>
  );
}
