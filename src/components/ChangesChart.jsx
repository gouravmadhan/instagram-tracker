import { History } from 'lucide-react';
import EmptyState from './ui/EmptyState.jsx';
import { fmtNumber } from '../lib/format.js';

const BAR = {
  success: 'bg-success',
  danger: 'bg-danger',
  info: 'bg-info',
  warning: 'bg-warning',
  muted: 'bg-fg-faint',
};

/** Horizontal bars for the six baseline-comparison categories. */
export default function ChangesChart({ changes, hasPrevious }) {
  if (!hasPrevious) {
    return (
      <EmptyState
        icon={History}
        title="No baseline saved yet"
        description="Review this upload, then use “Move current → previous”. Your next upload will show what changed."
        className="py-6"
      />
    );
  }

  const max = Math.max(...changes.map((c) => c.value), 1);
  return (
    <ul className="space-y-3">
      {changes.map((c) => (
        <li key={c.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="min-w-0 text-fg-muted">{c.label}</span>
            <span className="font-display text-sm font-semibold tabular-nums text-fg">{fmtNumber(c.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-raised" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${BAR[c.tone]}`}
              style={{ width: `${c.value === 0 ? 0 : Math.max((c.value / max) * 100, 3)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
