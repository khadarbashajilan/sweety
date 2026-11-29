/**
 * @file Placeholder shown while data loads.
 */

/** Grey bars in the shape of a list; screen readers hear "Loading". */
export default function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="skeleton" role="status">
      <span className="visually-hidden">Loading</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} aria-hidden="true" />
      ))}
    </div>
  );
}
