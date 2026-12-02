import { useMemo, useState } from 'react';
import { ArrowDownAZ, ArrowUpAZ, ExternalLink, Inbox, Search, SearchX } from 'lucide-react';
import Avatar from './ui/Avatar.jsx';
import EmptyState from './ui/EmptyState.jsx';
import IconButton from './ui/IconButton.jsx';

/**
 * Account rows for an analysis panel.
 * Ordering is the same alphabetical `localeCompare` sort as before — the
 * toggle only reverses that order, and search narrows it. Sorting works on a
 * copy so the `rows` prop is never mutated.
 */
export default function HandleList({
  rows,
  emptyLabel = 'Nothing here',
  emptyIcon = Inbox,
  renderActions,
}) {
  const [query, setQuery] = useState('');
  const [descending, setDescending] = useState(false);

  const sorted = useMemo(() => {
    const base = [...(rows || [])].sort((a, b) => a.username.localeCompare(b.username));
    return descending ? base.reverse() : base;
  }, [rows, descending]);

  const q = query.trim().toLowerCase().replace(/^@/, '');
  const visible = q ? sorted.filter((r) => r.username.toLowerCase().includes(q)) : sorted;

  if (!rows || rows.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyLabel} className="py-8" />;
  }

  const showToolbar = rows.length > 5;

  return (
    <div>
      {showToolbar && (
        <div className="mb-2 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-faint"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search usernames"
              aria-label="Search usernames"
              className="h-10 w-full rounded-lg border border-line bg-canvas pl-8 pr-3 text-[16px] text-fg transition-colors placeholder:text-fg-faint hover:border-line-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 sm:h-9 sm:text-[13px]"
            />
          </div>
          <IconButton
            label={descending ? 'Sorted Z to A — switch to A to Z' : 'Sorted A to Z — switch to Z to A'}
            icon={descending ? ArrowDownAZ : ArrowUpAZ}
            onClick={() => setDescending((d) => !d)}
            aria-pressed={descending}
            className="border border-line"
          />
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching usernames"
          description={`Nothing here matches “${query.trim()}”.`}
          className="py-8"
        />
      ) : (
        <ul className="max-h-[26rem] divide-y divide-line/70 overflow-y-auto pr-1 lg:overscroll-contain">
          {visible.map((row) => (
            <li key={row.username} className="py-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <a
                  href={row.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group/handle flex min-w-0 flex-1 basis-40 items-center gap-3 rounded-md py-0.5"
                >
                  <Avatar name={row.username} />
                  <span className="min-w-0 font-mono text-[13px] text-fg transition-colors [overflow-wrap:anywhere] group-hover/handle:text-brand-hover">
                    @{row.username}
                  </span>
                </a>
                <div className="ml-auto flex shrink-0 items-center gap-0.5">
                  {renderActions?.(row)}
                  <IconButton href={row.url} icon={ExternalLink} label="Open profile on Instagram" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {showToolbar && q && visible.length > 0 && (
        <p className="mt-2 text-xs text-fg-faint">
          Showing {visible.length} of {rows.length}
        </p>
      )}
    </div>
  );
}
