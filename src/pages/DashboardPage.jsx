import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowRightLeft,
  Ban,
  BadgeCheck,
  BellOff,
  Clock,
  Eye,
  Hourglass,
  History,
  Network,
  PieChart,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UploadCloud,
  UserCheck,
  UserMinus,
  UserPlus,
  UserX,
  Users,
  X,
} from 'lucide-react';
import ChangesChart from '../components/ChangesChart.jsx';
import DonutChart from '../components/DonutChart.jsx';
import HandleList from '../components/HandleList.jsx';
import ListEditor from '../components/ListEditor.jsx';
import Panel from '../components/Panel.jsx';
import SnapshotCard from '../components/SnapshotCard.jsx';
import StatCard from '../components/StatCard.jsx';
import UploadCard from '../components/UploadCard.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import SegmentedTabs from '../components/ui/SegmentedTabs.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  addToList,
  clearList,
  commitSnapshot,
  fetchConnections,
  fetchLists,
  fileToBase64,
  removeFromList,
  uploadZip,
} from '../api.js';
import { fmtDateTime, fmtNumber, fmtRelative } from '../lib/format.js';
import { deriveStats } from '../lib/stats.js';

const LIST_LABEL = { allowed: 'Allowed', disabled: 'Disabled', allowed_pending: 'Allowed pending' };

const GRID = 'grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3';

export default function DashboardPage({ status, onUploaded, onRefreshStatus }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState(null);
  const [pickedFile, setPickedFile] = useState(null);
  const [error, setError] = useState('');
  const [committing, setCommitting] = useState(false);
  const [movingUser, setMovingUser] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [conn, setConn] = useState({ key: null, data: null, error: '', errKey: null, loading: false });

  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('section');
  const analysis = status?.analysis;
  const stats = useMemo(() => deriveStats(status), [status]);

  const sections = [
    {
      id: 'status',
      label: 'Follow status',
      shortLabel: 'Status',
      icon: Users,
      count: analysis
        ? analysis.notFollowingBack.length +
          analysis.followersNotFollowedBack.length +
          analysis.startedFollowingCanRemoveFromAllowed.length +
          analysis.disabledAccountsBack.length +
          analysis.notInAllowedListAnymore.length
        : null,
    },
    {
      id: 'pending',
      label: 'Pending requests',
      shortLabel: 'Pending',
      icon: Hourglass,
      count: analysis
        ? analysis.pendingAllowed.length + analysis.pendingCanRemove.length + analysis.allowedPendingNotSent.length
        : null,
    },
    {
      id: 'changes',
      label: 'Changes since baseline',
      shortLabel: 'Changes',
      icon: History,
      count: analysis
        ? analysis.removedFromFollowingOnly.length +
          analysis.removedFromFollowersOnly.length +
          analysis.addedToFollowingOnly.length +
          analysis.addedToFollowersOnly.length +
          analysis.commonRemoved.length +
          analysis.commonAdded.length
        : null,
    },
    { id: 'connections', label: 'Followers & following', shortLabel: 'Connections', icon: Network, count: null },
    { id: 'watchlist', label: 'Watchlist', shortLabel: 'Watchlist', icon: Eye, count: watchlist.length },
  ];
  const section = sections.some((s) => s.id === requested) ? requested : 'status';

  // The full followers / following lists are fetched lazily the first time the
  // tab is opened, and again after each new upload (lastUploadAt changes).
  const connKey = status?.lastUploadAt || 'none';
  const loadConnections = useCallback(async (key) => {
    setConn((c) => ({ ...c, loading: true }));
    try {
      const data = await fetchConnections();
      setConn({ key, data, error: '', errKey: null, loading: false });
    } catch (err) {
      setConn((c) => ({ ...c, error: err.message, errKey: key, loading: false }));
    }
  }, []);
  useEffect(() => {
    if (section === 'connections' && analysis && !conn.loading && conn.key !== connKey && conn.errKey !== connKey) {
      loadConnections(connKey);
    }
  }, [section, analysis, connKey, conn.loading, conn.key, conn.errKey, loadConnections]);

  function setSection(id) {
    setSearchParams(id === 'status' ? {} : { section: id }, { replace: true });
  }

  function jumpTo(id) {
    setSection(id);
    requestAnimationFrame(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('explorer')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  }

  useEffect(() => {
    fetchLists()
      .then((d) => setWatchlist(d.watchlist || []))
      .catch(() => {})
      .finally(() => setWatchlistLoading(false));
  }, []);

  const watchlistHandlers = {
    onAdd: async (usernames) => {
      const result = await addToList('watchlist', usernames);
      setWatchlist(result.usernames);
      return result;
    },
    onRemove: async (username) => {
      const result = await removeFromList('watchlist', username);
      setWatchlist(result.usernames);
    },
    onClearAll: async () => {
      const result = await clearList('watchlist');
      setWatchlist(result.usernames);
    },
  };

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.zip')) {
        setError('Please upload the .zip export from Instagram.');
        return;
      }
      setError('');
      setPickedFile({ name: file.name, size: file.size });
      setBusy(true);
      setStage('reading');
      try {
        const base64 = await fileToBase64(file);
        setStage('uploading');
        const result = await uploadZip(base64);
        onUploaded(result);
        toast.success(
          `Analysis complete — ${result.currentFollowersCount} followers, ${result.currentFollowingCount} following`
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
        setStage(null);
      }
    },
    [onUploaded, toast]
  );

  async function handleCommit() {
    setCommitting(true);
    try {
      await commitSnapshot();
      await onRefreshStatus();
      toast.success('Baseline updated. Your next upload will be compared against it.');
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setCommitting(false);
    }
  }

  async function handleMove(type, username) {
    setMovingUser(username);
    try {
      await addToList(type, username);
      await onRefreshStatus();
      toast.success(`@${username} added to ${LIST_LABEL[type]}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setMovingUser(null);
    }
  }

  async function handleRemoveFromList(type, username) {
    setMovingUser(username);
    try {
      await removeFromList(type, username);
      await onRefreshStatus();
      toast.success(`@${username} removed from ${LIST_LABEL[type]}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setMovingUser(null);
    }
  }

  const removeAction = (type) => (row) => (
    <IconButton
      tone="danger"
      icon={X}
      label={`Remove from ${LIST_LABEL[type]}`}
      disabled={movingUser === row.username}
      onClick={() => handleRemoveFromList(type, row.username)}
    />
  );

  const uploadCard = (
    <UploadCard
      variant={analysis ? 'compact' : 'hero'}
      busy={busy}
      stage={stage}
      file={pickedFile}
      error={error}
      onFile={handleFile}
    />
  );

  return (
    <div>
      <header className="mb-5 sm:mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-fg sm:text-[28px]">Dashboard</h1>
        <p className="mt-1 text-sm text-fg-muted">
          {status?.hasCurrent ? (
            <span title={fmtDateTime(status.lastUploadAt)}>Last upload {fmtRelative(status.lastUploadAt)}</span>
          ) : (
            'Upload your Instagram export to get started.'
          )}
        </p>
      </header>

      {!analysis && <div className="mb-8">{uploadCard}</div>}

      {analysis && stats && (
        <>
          <section aria-label="Overview" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard
              icon={Users}
              tone="brand"
              label="Followers"
              value={stats.followers}
              delta={stats.followersDelta}
              deltaGood="up"
              hint="Accounts following you"
              onClick={() => jumpTo('connections')}
            />
            <StatCard
              icon={UserCheck}
              tone="info"
              label="Following"
              value={stats.following}
              delta={stats.followingDelta}
              hint="Accounts you follow"
              onClick={() => jumpTo('connections')}
            />
            <StatCard
              icon={UserMinus}
              tone="danger"
              label="Not following back"
              value={stats.notFollowingBack}
              hint="Excludes allowed and disabled"
              onClick={() => jumpTo('status')}
            />
            <StatCard
              icon={UserPlus}
              tone="warning"
              label="You don’t follow back"
              value={stats.theyFollowNoReturn}
              hint="They follow you, you don’t"
              onClick={() => jumpTo('status')}
            />
            <StatCard
              icon={Sparkles}
              tone="success"
              label="New followers"
              value={stats.hasPrevious ? stats.newFollowers : '—'}
              hint={stats.hasPrevious ? 'Since your saved baseline' : 'Needs a saved baseline'}
              onClick={() => jumpTo('changes')}
            />
            <StatCard
              icon={UserX}
              tone="danger"
              label="Unfollowers"
              value={stats.hasPrevious ? stats.unfollowers : '—'}
              hint={stats.hasPrevious ? 'Unfollowed you since baseline' : 'Needs a saved baseline'}
              onClick={() => jumpTo('changes')}
            />
            <StatCard
              icon={Hourglass}
              tone="info"
              label="Pending requests"
              value={stats.pending}
              hint="Outgoing follow requests"
              onClick={() => jumpTo('pending')}
            />
            <StatCard
              icon={ArrowRightLeft}
              tone="brand"
              label="Follow-back rate"
              value={`${stats.followBackRate}%`}
              hint={`${fmtNumber(stats.mutuals)} mutual accounts`}
            />
          </section>

          <section aria-label="Charts" className="mt-4 grid gap-4 lg:grid-cols-5">
            <Card className="p-4 sm:p-5 lg:col-span-3">
              <CardHeader
                icon={PieChart}
                title="Follow-back breakdown"
                description="How the accounts you’re connected to split up."
                className="mb-5"
              />
              <DonutChart
                centerValue={`${stats.followBackRate}%`}
                centerLabel="follow you back"
                ariaLabel={`${fmtNumber(stats.mutuals)} mutual, ${fmtNumber(stats.youFollowNoReturn)} you follow without a follow back, ${fmtNumber(stats.theyFollowNoReturn)} follow you without a follow back`}
                segments={[
                  { key: 'mutual', label: 'Follow each other', value: stats.mutuals, color: '#7C6FFF' },
                  { key: 'you', label: 'You follow, they don’t follow back', value: stats.youFollowNoReturn, color: '#FBBF24' },
                  { key: 'they', label: 'They follow, you don’t follow back', value: stats.theyFollowNoReturn, color: '#60A5FA' },
                ]}
              />
            </Card>
            <Card className="p-4 sm:p-5 lg:col-span-2">
              <CardHeader
                icon={History}
                tone="info"
                title="Changes since baseline"
                description="Compared with the snapshot you saved."
                className="mb-5"
              />
              <ChangesChart changes={stats.changes} hasPrevious={stats.hasPrevious} />
            </Card>
          </section>

          <section aria-label="Data and snapshots" className="mt-4 grid gap-4 lg:grid-cols-2">
            {uploadCard}
            <SnapshotCard status={status} stats={stats} committing={committing} onCommit={handleCommit} />
          </section>
        </>
      )}

      <section id="explorer" aria-label="Explore accounts" className="mt-8 scroll-mt-20 lg:scroll-mt-6">
        <h2 className="mb-3 font-display text-lg font-semibold text-fg">Explore accounts</h2>
        <SegmentedTabs
          tabs={sections}
          value={section}
          onChange={setSection}
          label="Account categories"
          idPrefix="explorer"
        />

        <div id="explorer-panel" role="tabpanel" aria-labelledby={`explorer-${section}`} className="mt-4">
          {section === 'watchlist' &&
            (watchlistLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : (
              <ListEditor
                icon={Eye}
                tone="info"
                title="Watchlist"
                description="Usernames you just want to keep an eye on and view anytime — doesn’t affect any of the analysis."
                usernames={watchlist}
                split
                {...watchlistHandlers}
              />
            ))}

          {section !== 'watchlist' && !analysis && (
            <Card>
              <EmptyState
                icon={UploadCloud}
                title="No data to analyse yet"
                description="Upload your Instagram export above and this view will fill in. After you review it, use “Move current → previous” so the next upload is compared against it."
              />
            </Card>
          )}

          {section === 'status' && analysis && (
            <div className={GRID}>
              <Panel
                icon={UserMinus}
                tone="danger"
                title="Not following back"
                hint="You follow them, they don't follow you, and they're not on your allowed list."
                count={analysis.notFollowingBack.length}
              >
                <HandleList
                  rows={analysis.notFollowingBack}
                  emptyLabel="Everyone follows you back 🎉"
                  emptyIcon={BadgeCheck}
                  renderActions={(row) => (
                    <>
                      <IconButton
                        tone="success"
                        icon={ShieldCheck}
                        label="Allow — keep following without a follow back"
                        disabled={movingUser === row.username}
                        onClick={() => handleMove('allowed', row.username)}
                      />
                      <IconButton
                        tone="danger"
                        icon={Ban}
                        label="Mark as disabled / deactivated"
                        disabled={movingUser === row.username}
                        onClick={() => handleMove('disabled', row.username)}
                      />
                    </>
                  )}
                />
              </Panel>

              <Panel
                icon={UserPlus}
                tone="info"
                title="Follow you, but you don't follow back"
                hint="In your followers list but not in your following list."
                count={analysis.followersNotFollowedBack.length}
              >
                <HandleList rows={analysis.followersNotFollowedBack} emptyLabel="You follow everyone back." emptyIcon={BadgeCheck} />
              </Panel>

              <Panel
                icon={UserCheck}
                tone="success"
                title="Started following back"
                hint="On your allowed list, and now following you — safe to remove from allowed."
                count={analysis.startedFollowingCanRemoveFromAllowed.length}
              >
                <HandleList rows={analysis.startedFollowingCanRemoveFromAllowed} emptyLabel="None yet." />
              </Panel>

              <Panel
                icon={BadgeCheck}
                tone="success"
                title="Disabled accounts that are back"
                hint="On your disabled list, but now showing up in your followers again — likely reactivated."
                count={analysis.disabledAccountsBack.length}
              >
                <HandleList
                  rows={analysis.disabledAccountsBack}
                  emptyLabel="None back yet."
                  renderActions={removeAction('disabled')}
                />
              </Panel>

              <Panel
                icon={TriangleAlert}
                tone="warning"
                title="Allowed, but not followed anymore"
                hint="On your allowed list, but you don't currently follow them."
                count={analysis.notInAllowedListAnymore.length}
              >
                <HandleList
                  rows={analysis.notInAllowedListAnymore}
                  emptyLabel="List is consistent."
                  emptyIcon={BadgeCheck}
                  renderActions={removeAction('allowed')}
                />
              </Panel>
            </div>
          )}

          {section === 'pending' && analysis && (
            <div className={GRID}>
              <Panel
                icon={Hourglass}
                tone="success"
                title="Pending requests — allowed"
                hint="Outgoing follow requests you've explicitly allowed to stay pending."
                count={analysis.pendingAllowed.length}
              >
                <HandleList
                  rows={analysis.pendingAllowed}
                  emptyLabel="None."
                  renderActions={removeAction('allowed_pending')}
                />
              </Panel>

              <Panel
                icon={Clock}
                tone="danger"
                title="Pending requests — can cancel"
                hint="Outgoing requests not on your allowed-pending list."
                count={analysis.pendingCanRemove.length}
              >
                <HandleList
                  rows={analysis.pendingCanRemove}
                  emptyLabel="None."
                  renderActions={(row) => (
                    <IconButton
                      tone="success"
                      icon={ShieldCheck}
                      label="Allow this pending request"
                      disabled={movingUser === row.username}
                      onClick={() => handleMove('allowed_pending', row.username)}
                    />
                  )}
                />
              </Panel>

              <Panel
                icon={BellOff}
                tone="muted"
                title="Not sending follow request anymore"
                hint="On your allowed-pending list, but the request is no longer among the ones you've sent — cancelled, accepted or declined."
                count={analysis.allowedPendingNotSent.length}
              >
                <HandleList
                  rows={analysis.allowedPendingNotSent}
                  emptyLabel="None."
                  renderActions={removeAction('allowed_pending')}
                />
              </Panel>
            </div>
          )}

          {section === 'connections' && analysis && (
            <>
              {conn.error && conn.key !== connKey ? (
                <Alert tone="danger" title="Couldn’t load your followers and following">
                  <p>{conn.error}</p>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={RefreshCw}
                    className="mt-3"
                    onClick={() => loadConnections(connKey)}
                  >
                    Try again
                  </Button>
                </Alert>
              ) : !conn.data || conn.key !== connKey ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-busy="true" aria-label="Loading">
                  <Skeleton className="h-96 rounded-xl" />
                  <Skeleton className="h-96 rounded-xl" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <Panel
                    icon={Users}
                    tone="brand"
                    title="Followers"
                    hint="Accounts that follow you, from your current snapshot."
                    count={conn.data.followers.length}
                  >
                    <HandleList rows={conn.data.followers} emptyLabel="No followers in this snapshot." />
                  </Panel>
                  <Panel
                    icon={UserCheck}
                    tone="info"
                    title="Following"
                    hint="Accounts you follow, from your current snapshot."
                    count={conn.data.following.length}
                  >
                    <HandleList rows={conn.data.following} emptyLabel="You aren’t following anyone in this snapshot." />
                  </Panel>
                </div>
              )}
            </>
          )}

          {section === 'changes' && analysis && (
            <>
              {!stats?.hasPrevious && (
                <Alert tone="info" title="No baseline saved yet" className="mb-4">
                  Every account shows as new until you use “Move current → previous” on a snapshot you’ve reviewed.
                </Alert>
              )}
              <div className={GRID}>
                <Panel
                  icon={UserMinus}
                  tone="warning"
                  title="Removed since last baseline"
                  hint="No longer in your following list (and not also missing from followers)."
                  count={analysis.removedFromFollowingOnly.length}
                >
                  <HandleList rows={analysis.removedFromFollowingOnly} emptyLabel="Nothing removed." />
                </Panel>

                <Panel
                  icon={UserX}
                  tone="danger"
                  title="Unfollowed you since last baseline"
                  hint="No longer in your followers list (and you're still following them)."
                  count={analysis.removedFromFollowersOnly.length}
                >
                  <HandleList rows={analysis.removedFromFollowersOnly} emptyLabel="Nobody unfollowed you." />
                </Panel>

                <Panel
                  icon={UserPlus}
                  tone="info"
                  title="New follows since last baseline"
                  hint="Added to your following list since the last committed snapshot."
                  count={analysis.addedToFollowingOnly.length}
                >
                  <HandleList rows={analysis.addedToFollowingOnly} emptyLabel="No new follows." />
                </Panel>

                <Panel
                  icon={Sparkles}
                  tone="success"
                  title="New followers since last baseline"
                  hint="Added to your followers list since the last committed snapshot."
                  count={analysis.addedToFollowersOnly.length}
                >
                  <HandleList rows={analysis.addedToFollowersOnly} emptyLabel="No new followers." />
                </Panel>

                <Panel
                  icon={Ban}
                  tone="muted"
                  title="Mutually removed"
                  hint="Missing from both following and followers vs. the last baseline — likely deleted/deactivated accounts."
                  count={analysis.commonRemoved.length}
                >
                  <HandleList rows={analysis.commonRemoved} emptyLabel="None." />
                </Panel>

                <Panel
                  icon={Users}
                  tone="success"
                  title="Mutually added"
                  hint="New in both following and followers vs. the last baseline — a new mutual."
                  count={analysis.commonAdded.length}
                >
                  <HandleList rows={analysis.commonAdded} emptyLabel="None." />
                </Panel>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
