/**
 * @file Friendly message for when there is nothing to show.
 */

/** A muted box with the given text. */
export default function EmptyState({ message }: { message: string }) {
  return <p className="empty">{message}</p>;
}
