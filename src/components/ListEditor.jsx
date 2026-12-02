import { useMemo, useState } from 'react';
import { ArrowDownAZ, ArrowUpAZ, ExternalLink, ListPlus, Search, SearchX, Trash2, UserRound, X } from 'lucide-react';
import { cn } from '../lib/cn.js';
import Avatar from './ui/Avatar.jsx';
import Badge from './ui/Badge.jsx';
import Button from './ui/Button.jsx';
import { Card, CardHeader } from './ui/Card.jsx';
import EmptyState from './ui/EmptyState.jsx';
import Field from './ui/Field.jsx';
import IconButton from './ui/IconButton.jsx';
import { ConfirmDialog } from './ui/Modal.jsx';
import { useToast } from './ui/Toast.jsx';

// Mirrors the server's parsing (comma / space / newline separated, optional @)
// purely to show a live "N ready to add" count. The API still does the real parse.
function parseNames(text) {
  const seen = new Set();
  for (const raw of text.split(/[\s,]+/)) {
    const clean = raw.trim().replace(/^@/, '');
    if (clean) seen.add(clean);
  }
  return [...seen];
}

export default function ListEditor({
  title,
  description,
  icon,
  tone = 'brand',
  usernames,
  onAdd,
  onRemove,
  onClearAll,
  split = false,
}) {
  const toast = useToast();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [filter, setFilter] = useState('');
  const [descending, setDescending] = useState(false);

  const ready = useMemo(() => parseNames(value), [value]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!value.trim()) return;
    setBusy(true);
    try {
      const before = usernames.length;
      const result = await onAdd(value);
      const after = result?.usernames?.length ?? before;
      const pasted = result?.processed?.length ?? 0;
      const added = after - before;
      if (pasted > 1) {
        toast.success(`Added ${added} new to ${title} (${pasted} pasted, ${pasted - added} already on the list).`);
      } else {
        toast.success(added > 0 ? `Added to ${title}.` : `Already on ${title}.`);
      }
      setValue('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(u) {
    setRemoving(u);
    try {
      await onRemove(u);
      toast.success(`Removed @${u} from ${title}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRemoving(null);
    }
  }

  async function handleClearAll() {
    setClearing(true);
    try {
      await onClearAll();
      toast.success(`Cleared ${title}.`);
      setConfirmClear(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setClearing(false);
    }
  }

  // Same default string sort as before, applied to a copy (never to state),
  // with an optional reverse.
  const q = filter.trim().toLowerCase().replace(/^@/, '');
  const filtered = q ? usernames.filter((u) => u.toLowerCase().includes(q)) : usernames;
  const sortedList = useMemo(() => {
    const base = [...filtered].sort();
    return descending ? base.reverse() : base;
  }, [filtered, descending]);

  const addForm = (
    <form onSubmit={handleAdd} noValidate>
      <Field
        as="textarea"
        label="Add usernames"
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={'username\nor paste many — commas, spaces or new lines'}
        hint="The @ is optional. Duplicates are ignored."
        inputClassName="font-mono resize-y min-h-[5.5rem]"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="min-w-0 text-[13px] text-fg-muted" aria-live="polite">
          {ready.length > 0 ? `${ready.length} ready to add` : ''}
        </p>
        <Button type="submit" variant="primary" icon={ListPlus} loading={busy} disabled={ready.length === 0}>
          {ready.length > 1 ? `Add ${ready.length}` : 'Add'}
        </Button>
      </div>
    </form>
  );

  const listView = (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-[15px] font-semibold text-fg">On this list</h3>
          <Badge tone="brand">{usernames.length}</Badge>
        </div>
        <Button
          variant="danger"
          size="sm"
          icon={Trash2}
          onClick={() => setConfirmClear(true)}
          disabled={usernames.length === 0}
        >
          Remove all
        </Button>
      </div>

      {usernames.length > 5 && (
        <div className="mb-2 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-faint"
            />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search this list"
              aria-label="Search this list"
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

      {usernames.length === 0 ? (
        <EmptyState
          icon={UserRound}
          title="No usernames yet"
          description="Add usernames above and they’ll show up here."
          className="py-8"
        />
      ) : sortedList.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching usernames"
          description={`Nothing here matches “${filter.trim()}”.`}
          className="py-8"
        />
      ) : (
        <ul className={cn('divide-y divide-line/70 overflow-y-auto pr-1 lg:overscroll-contain', split ? 'max-h-[26rem] lg:max-h-[32rem]' : 'max-h-[26rem]')}>
          {sortedList.map((u) => {
            const url = `https://www.instagram.com/${u}`;
            return (
              <li key={u} className="py-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="group/handle flex min-w-0 flex-1 basis-40 items-center gap-3 rounded-md py-0.5"
                  >
                    <Avatar name={u} />
                    <span className="min-w-0 font-mono text-[13px] text-fg transition-colors [overflow-wrap:anywhere] group-hover/handle:text-brand-hover">
                      @{u}
                    </span>
                  </a>
                  <div className="ml-auto flex shrink-0 items-center gap-0.5">
                    <IconButton href={url} icon={ExternalLink} label="Open profile on Instagram" />
                    <IconButton
                      tone="danger"
                      icon={X}
                      label={`Remove @${u}`}
                      disabled={removing === u}
                      onClick={() => handleRemove(u)}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  const confirmDialog = (
    <ConfirmDialog
      open={confirmClear}
      onClose={() => setConfirmClear(false)}
      onConfirm={handleClearAll}
      loading={clearing}
      tone="danger"
      title={`Remove all from ${title}?`}
      description={`This removes all ${usernames.length} usernames from “${title}”. It can’t be undone.`}
      confirmLabel="Remove all"
    />
  );

  if (split) {
    return (
      <>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Card className="h-fit p-4 sm:p-5">
            <CardHeader icon={icon} tone={tone} title={title} description={description} className="mb-4" />
            {addForm}
          </Card>
          <Card className="p-4 sm:p-5">{listView}</Card>
        </div>
        {confirmDialog}
      </>
    );
  }

  return (
    <>
      <Card className="p-4 sm:p-5">
        <CardHeader
          icon={icon}
          tone={tone}
          title={title}
          description={description}
          right={<Badge tone="brand">{usernames.length}</Badge>}
          className="mb-4"
        />
        {addForm}
        <div className="my-4 h-px bg-line" aria-hidden="true" />
        {listView}
      </Card>
      {confirmDialog}
    </>
  );
}
