/**
 * @file Readings page: pick a day, then add, edit and delete its readings.
 */

import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import Skeleton from '../components/Skeleton';
import type { Reading } from '../types';
import { formatDate, todayInAppTz } from '../utils/dates';
import { dateError } from '../utils/validateReading';

/** The outcome of the latest load. */
interface Loaded {
  date: string;
  readings: Reading[];
  error: string;
}

/** The readings screen. */
export default function ReadingsPage() {
  // picked is what the input shows; date is the last usable value of it.
  const [picked, setPicked] = useState(todayInAppTz);
  const [date, setDate] = useState(todayInAppTz);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [version, setVersion] = useState(0); // bump to reload and reset the form
  const [editing, setEditing] = useState<Reading | null>(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    let stale = false; // ignore a slow response for a date no longer shown

    api
      .get<{ readings: Reading[] }>('/readings', { params: { date } })
      .then(({ data }) => {
        if (!stale) setLoaded({ date, readings: data.readings, error: '' });
      })
      .catch((failure) => {
        if (!stale) setLoaded({ date, readings: [], error: errorMessage(failure) });
      });

    return () => {
      stale = true;
    };
  }, [date, version]);

  /** Shows another day and leaves edit mode. */
  function showDate(next: string) {
    setPicked(next);
    if (dateError(next)) return;
    setDate(next);
    setEditing(null);
    setDeleteError('');
  }

  /** Shows the saved reading's day and resets the form. */
  function saved(reading: Reading) {
    showDate(reading.date);
    setVersion((n) => n + 1);
  }

  /** Deletes after the user confirms. */
  async function remove(reading: Reading) {
    const label = `${reading.slotLabel} reading of ${formatDate(reading.date)}`;
    if (!window.confirm(`Delete the ${label}?`)) return;

    setDeleteError('');
    try {
      await api.delete(`/readings/${reading.id}`);
      if (editing?.id === reading.id) setEditing(null);
      setVersion((n) => n + 1);
    } catch (failure) {
      setDeleteError(errorMessage(failure));
    }
  }

  const loading = loaded?.date !== date;
  const pickedError = dateError(picked);

  return (
    <>
      <div className="page-head">
        <h1>Readings</h1>
        <div>
          <label className="date-filter">
            Show readings for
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

      <div className="readings-layout">
        <section className="panel" aria-live="polite">
          <div className="panel-head">
            <h2>{formatDate(date)}</h2>
            {!loading && !loaded.error && (
              <p className="muted">{loaded.readings.length} of 4 recorded</p>
            )}
          </div>
          {loading ? (
            <Skeleton />
          ) : loaded.error ? (
            <p className="error" role="alert">
              {loaded.error}
            </p>
          ) : loaded.readings.length === 0 ? (
            <EmptyState
              message="No readings for this day yet."
              hint="Add the first one with the form."
            />
          ) : (
            <ReadingList
              readings={loaded.readings}
              editingId={editing?.id}
              onEdit={setEditing}
              onDelete={remove}
            />
          )}
          {deleteError && (
            <p className="error" role="alert">
              {deleteError}
            </p>
          )}
        </section>

        <ReadingForm
          key={editing ? `edit-${editing.id}` : `new-${date}-${version}`}
          initialDate={date}
          editing={editing}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      </div>
    </>
  );
}
