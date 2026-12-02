import { fmtNumber } from '../lib/format.js';

const R = 52;
const C = 2 * Math.PI * R;
const GAP = 3;

/** Ring chart. `segments`: [{ key, label, value, color }] — zero segments are skipped. */
export default function DonutChart({ segments, centerValue, centerLabel, ariaLabel }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const visible = segments.filter((s) => s.value > 0);
  let offset = 0;
  const arcs = visible.map((seg) => {
    const share = (seg.value / total) * C;
    const len = Math.max(share - (visible.length > 1 ? GAP : 0), 0.5);
    const arc = { seg, len, offset };
    offset += share;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
      <svg viewBox="0 0 140 140" role="img" aria-label={ariaLabel} className="h-44 w-44 shrink-0">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#1E1E2B" strokeWidth="14" />
        <g transform="rotate(-90 70 70)">
          {arcs.map(({ seg, len, offset: o }) => (
            <circle
              key={seg.key}
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-o}
            />
          ))}
        </g>
        <text x="70" y="70" textAnchor="middle" className="fill-fg font-display" fontSize="27" fontWeight="600">
          {centerValue}
        </text>
        <text x="70" y="87" textAnchor="middle" className="fill-fg-muted" fontSize="10">
          {centerLabel}
        </text>
      </svg>

      <ul className="w-full min-w-0 flex-1 space-y-2.5">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-3">
            <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="min-w-0 flex-1 text-[13px] leading-snug text-fg-muted">{s.label}</span>
            <span className="font-display text-sm font-semibold tabular-nums text-fg">{fmtNumber(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
