/**
 * @file Friendly message for when there is nothing to show.
 */

interface Props {
  message: string;
  hint?: string;
}

/** The message, with an optional line on what to do next. */
export default function EmptyState({ message, hint }: Props) {
  return (
    <div className="empty">
      <p>{message}</p>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
