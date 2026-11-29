/**
 * @file Form for adding a reading or editing an existing one.
 */

import { useState } from 'react';
import axios from 'axios';
import { api, errorMessage } from '../api/client';
import { SLOTS } from '../constants/slots';
import type { Reading } from '../types';
import { todayInAppTz } from '../utils/dates';
import { validateReading, type FieldError, type ReadingDraft } from '../utils/validateReading';

interface Props {
  initialDate: string;
  editing: Reading | null;
  onSaved: (reading: Reading) => void;
  onCancel: () => void;
}

/**
 * Validates, then creates or updates the reading. Give it a new key to reset it.
 */
export default function ReadingForm({ initialDate, editing, onSaved, onCancel }: Props) {
  const [draft, setDraft] = useState<ReadingDraft>({
    date: editing?.date ?? initialDate,
    slot: editing?.slot ?? '',
    value: editing ? String(editing.value) : '',
  });
  const [error, setError] = useState<FieldError | null>(null);
  const [busy, setBusy] = useState(false);

  /** Sends the draft if it passes the client checks. */
  async function submit() {
    const invalid = validateReading(draft);
    setError(invalid);
    if (invalid) return;

    setBusy(true);
    try {
      const body = { ...draft, value: Number(draft.value.trim()) };
      const { data } = editing
        ? await api.put<Reading>(`/readings/${editing.id}`, body)
        : await api.post<Reading>('/readings', body);
      onSaved(data);
    } catch (failure) {
      const field = axios.isAxiosError(failure) ? failure.response?.data?.error?.field : null;
      setError({ field: field ?? null, message: errorMessage(failure) });
      setBusy(false);
    }
  }

  /** Updates one field of the draft. */
  const change = (name: keyof ReadingDraft, text: string) => setDraft({ ...draft, [name]: text });

  /** Marks the field at fault and links it to its message. */
  const invalid = (field: string) =>
    error?.field === field
      ? { 'aria-invalid': true, 'aria-describedby': `reading-${field}-error` }
      : {};

  /** The error under a field, if it is the one at fault. */
  const errorFor = (field: string | null) =>
    error?.field === field && (
      <span className="error" role="alert" id={`reading-${field}-error`}>
        {error.message}
      </span>
    );

  return (
    <form
      className="panel reading-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <h2>{editing ? 'Edit reading' : 'Add reading'}</h2>
      <label>
        Date
        <input
          type="date"
          {...invalid('date')}
          max={todayInAppTz()}
          value={draft.date}
          onChange={(event) => change('date', event.target.value)}
        />
      </label>
      {errorFor('date')}
      <label>
        Time slot
        <select
          {...invalid('slot')}
          value={draft.slot}
          onChange={(event) => change('slot', event.target.value)}
        >
          <option value="">Choose a slot</option>
          {Object.entries(SLOTS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {errorFor('slot')}
      <label>
        Glucose (mg/dl)
        <input
          className="value-input"
          inputMode="numeric"
          autoComplete="off"
          {...invalid('value')}
          value={draft.value}
          onChange={(event) => change('value', event.target.value)}
        />
      </label>
      {errorFor('value')}
      {errorFor(null)}
      <div className="actions">
        <button type="submit" disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add reading'}
        </button>
        {editing && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
