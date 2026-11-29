/**
 * @file The readings of one day, with Edit and Delete.
 */

import type { Reading } from '../types';

interface Props {
  readings: Reading[];
  editingId?: number;
  onEdit: (reading: Reading) => void;
  onDelete: (reading: Reading) => void;
}

/** One row per reading, in the order the API returns them (slot order). */
export default function ReadingList({ readings, editingId, onEdit, onDelete }: Props) {
  return (
    <ul className="readings">
      {readings.map((reading) => (
        <li key={reading.id} className={reading.id === editingId ? 'selected' : undefined}>
          <span>{reading.slotLabel}</span>
          <strong>
            {reading.value} <small>mg/dl</small>
          </strong>
          <div className="actions">
            <button
              type="button"
              className="quiet"
              aria-label={`Edit ${reading.slotLabel}`}
              onClick={() => onEdit(reading)}
            >
              Edit
            </button>
            <button
              type="button"
              className="quiet danger"
              aria-label={`Delete ${reading.slotLabel}`}
              onClick={() => onDelete(reading)}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
