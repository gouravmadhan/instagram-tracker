import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Ban, Eye, Hourglass, ShieldCheck } from 'lucide-react';
import ListEditor from '../components/ListEditor.jsx';
import Alert from '../components/ui/Alert.jsx';
import SegmentedTabs from '../components/ui/SegmentedTabs.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { addToList, clearList, fetchLists, removeFromList } from '../api.js';

const EMPTY = { allowed: [], disabled: [], allowed_pending: [], watchlist: [] };

const LISTS = [
  {
    id: 'allowed',
    title: 'Allowed',
    tabLabel: 'Allowed',
    short: 'Allowed',
    icon: ShieldCheck,
    tone: 'success',
    description: "Accounts you're fine not being followed back by — excluded from 'not following back'.",
  },
  {
    id: 'disabled',
    title: 'Disabled / deactivated',
    tabLabel: 'Disabled',
    short: 'Disabled',
    icon: Ban,
    tone: 'danger',
    description: "Accounts that are gone or deactivated — also excluded from 'not following back'.",
  },
  {
    id: 'allowed_pending',
    title: 'Allowed pending requests',
    tabLabel: 'Allowed pending',
    short: 'Pending',
    icon: Hourglass,
    tone: 'warning',
    description: "Outgoing follow requests you're fine leaving pending indefinitely.",
  },
  {
    id: 'watchlist',
    title: 'Watchlist',
    tabLabel: 'Watchlist',
    short: 'Watchlist',
    icon: Eye,
    tone: 'info',
    description: "Usernames you just want to keep an eye on and view anytime — doesn't affect any of the analysis.",
  },
];

export default function ListsPage({ onRefreshStatus }) {
  const [lists, setLists] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  const requested = searchParams.get('list');
  const activeId = LISTS.some((l) => l.id === requested) ? requested : 'allowed';
  const active = LISTS.find((l) => l.id === activeId);

  useEffect(() => {
    fetchLists()
      .then(setLists)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function makeHandlers(type) {
    return {
      onAdd: async (usernames) => {
        const result = await addToList(type, usernames);
        setLists((prev) => ({ ...prev, [type]: result.usernames }));
        onRefreshStatus?.();
        return result;
      },
      onRemove: async (username) => {
        const result = await removeFromList(type, username);
        setLists((prev) => ({ ...prev, [type]: result.usernames }));
        onRefreshStatus?.();
      },
      onClearAll: async () => {
        const result = await clearList(type);
        setLists((prev) => ({ ...prev, [type]: result.usernames }));
        onRefreshStatus?.();
      },
    };
  }

  const tabs = LISTS.map((l) => ({
    id: l.id,
    label: l.tabLabel,
    shortLabel: l.short,
    icon: l.icon,
    count: loading ? null : lists[l.id].length,
  }));

  return (
    <div>
      <header className="mb-5 sm:mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-fg sm:text-[28px]">Manage lists</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Changes here update the analysis on the dashboard immediately — no re-upload needed.
        </p>
      </header>

      {error && (
        <Alert tone="danger" title="Couldn’t load your lists" className="mb-4">
          {error}
        </Alert>
      )}

      <SegmentedTabs
        tabs={tabs}
        value={activeId}
        onChange={(id) => setSearchParams(id === 'allowed' ? {} : { list: id }, { replace: true })}
        label="Lists"
        idPrefix="lists"
      />

      <div id="lists-panel" role="tabpanel" aria-labelledby={`lists-${activeId}`} className="mt-4">
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : (
          <ListEditor
            key={activeId}
            icon={active.icon}
            tone={active.tone}
            title={active.title}
            description={active.description}
            usernames={lists[activeId]}
            split
            {...makeHandlers(activeId)}
          />
        )}
      </div>
    </div>
  );
}
