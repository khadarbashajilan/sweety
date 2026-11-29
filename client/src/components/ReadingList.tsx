/**
 * @file The readings of one day, with Edit and Delete.
 */

import type { Reading } from '../types';

interface Props {
  readings: Reading[];
  onEdit: (reading: Reading) => void;
  onDelete: (reading: Reading) => void;
}

/** One row per reading, in the order the API returns them (slot order). */
export default function ReadingList({ readings, onEdit, onDelete }: Props) {
  return (
    <ul className="readings">
      {readings.map((reading) => (
        <li key={reading.id}>
          <span>{reading.slotLabel}</span>
          <strong>{reading.value} mg/dl</strong>
          <div className="actions">
            <button
              type="button"
              aria-label={`Edit ${reading.slotLabel}`}
              onClick={() => onEdit(reading)}
            >
              Edit
            </button>
            <button
              type="button"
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
