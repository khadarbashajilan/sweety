/**
 * @file One report: its date range and figures.
 */

import type { ReactNode } from 'react';
import type { Report } from '../types';
import { formatDate } from '../utils/dates';
import EmptyState from './EmptyState';

interface Props {
  title: string;
  report: Report;
  children?: ReactNode;
}

/** Shows highest, lowest, average and count, or an empty state. */
export default function ReportCard({ title, report, children }: Props) {
  const { from, to, count, highest, lowest, average } = report;
  const range = from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`;

  return (
    <section className="card" aria-label={title}>
      <h2>{title}</h2>
      <p className="range">{range}</p>
      {count === 0 ? (
        <EmptyState message="No readings in this period." />
      ) : (
        <>
          <dl className="figures">
            <div>
              <dt>Highest</dt>
              <dd>{highest}</dd>
            </div>
            <div>
              <dt>Lowest</dt>
              <dd>{lowest}</dd>
            </div>
            <div>
              <dt>Average</dt>
              <dd>{average?.toFixed(1)}</dd>
            </div>
            <div>
              <dt>Readings</dt>
              <dd>{count}</dd>
            </div>
          </dl>
          {children}
        </>
      )}
    </section>
  );
}
