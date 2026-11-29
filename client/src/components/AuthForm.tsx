/**
 * @file Form shared by the login and register pages.
 */

import { useState, type ReactNode } from 'react';
import { errorMessage } from '../api/client';

interface Field {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password';
  autoComplete: string;
}

interface Props {
  title: string;
  fields: Field[];
  onSubmit: (values: Record<string, string>) => Promise<void>;
  footer: ReactNode;
}

/** Renders the fields, shows the server's error and disables the button while sending. */
export default function AuthForm({ title, fields, onSubmit, footer }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  /** Sends the values. On success the page redirects, so only failure resets the button. */
  async function submit() {
    setError('');
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-intro">
        <p className="brand">Sweety</p>
        <p>Record up to four glucose readings a day, then see how they add up.</p>
      </div>
      <div className="panel">
        <h1>{title}</h1>
        {/* noValidate: the server's messages are shown instead of the browser's */}
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          {fields.map((field) => (
            <label key={field.name}>
              {field.label}
              <input
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                value={values[field.name] ?? ''}
                onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
              />
            </label>
          ))}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy}>
            {busy ? 'Please wait…' : title}
          </button>
        </form>
        <p className="auth-footer">{footer}</p>
      </div>
    </main>
  );
}
