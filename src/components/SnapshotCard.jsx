import { useState } from 'react';
import { ArrowRightLeft, History } from 'lucide-react';
import { Card, CardHeader } from './ui/Card.jsx';
import Badge from './ui/Badge.jsx';
import Button from './ui/Button.jsx';
import { ConfirmDialog } from './ui/Modal.jsx';
import { fmtDateTime, fmtNumber, fmtRelative } from '../lib/format.js';

function SnapshotBlock({ title, badge, followers, following, footer, empty }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-raised/60 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-fg">{title}</p>
        {badge}
      </div>
      {empty ? (
        <p className="text-[13px] leading-relaxed text-fg-faint">{empty}</p>
      ) : (
        <dl className="space-y-1.5 text-[13px]">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-fg-muted">Followers</dt>
            <dd className="font-display text-base font-semibold tabular-nums text-fg">{fmtNumber(followers)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-fg-muted">Following</dt>
            <dd className="font-display text-base font-semibold tabular-nums text-fg">{fmtNumber(following)}</dd>
          </div>
        </dl>
      )}
      {footer && <p className="mt-2.5 text-xs text-fg-faint">{footer}</p>}
    </div>
  );
}

export default function SnapshotCard({ status, stats, committing, onCommit }) {
  const [confirming, setConfirming] = useState(false);
  const hasCurrent = Boolean(status?.hasCurrent);

  async function confirm() {
    const ok = await onCommit();
    if (ok) setConfirming(false);
  }

  return (
    <Card className="flex flex-col p-4 sm:p-5">
      <CardHeader
        icon={History}
        title="Snapshots"
        description="Every upload is compared against the baseline you save."
        className="mb-4"
      />

      <div className="grid grid-cols-2 gap-3">
        <SnapshotBlock
          title="Current"
          badge={hasCurrent ? <Badge tone="brand">Latest</Badge> : null}
          followers={status?.currentFollowersCount}
          following={status?.currentFollowingCount}
          empty={hasCurrent ? null : 'Nothing uploaded yet.'}
          footer={
            hasCurrent ? (
              <span title={fmtDateTime(status.lastUploadAt)}>Uploaded {fmtRelative(status.lastUploadAt)}</span>
            ) : null
          }
        />
        <SnapshotBlock
          title="Previous"
          badge={status?.hasPrevious ? <Badge tone="neutral">Baseline</Badge> : null}
          followers={stats?.previousFollowers}
          following={stats?.previousFollowing}
          empty={status?.hasPrevious ? null : 'No baseline saved yet.'}
        />
      </div>

      <Button
        variant="primary"
        icon={ArrowRightLeft}
        className="mt-4 w-full"
        disabled={!hasCurrent}
        onClick={() => setConfirming(true)}
      >
        Move current → previous
      </Button>
      <p className="mt-2.5 text-xs leading-relaxed text-fg-faint">
        Do this after you’ve reviewed an upload, so the next one is compared against it.
      </p>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={confirm}
        loading={committing}
        title="Move current to previous?"
        description="Your current snapshot becomes the new baseline for future uploads."
        confirmLabel="Move to previous"
      >
        <ul className="space-y-2 text-sm leading-relaxed text-fg-muted">
          <li>
            The current snapshot ({fmtNumber(status?.currentFollowersCount)} followers,{' '}
            {fmtNumber(status?.currentFollowingCount)} following) will be saved as the baseline.
          </li>
          {status?.hasPrevious && (
            <li>
              Your existing baseline ({fmtNumber(stats?.previousFollowers)} followers,{' '}
              {fmtNumber(stats?.previousFollowing)} following) will be replaced and can’t be restored.
            </li>
          )}
          <li>The “changes since baseline” lists will start from zero until your next upload.</li>
        </ul>
      </ConfirmDialog>
    </Card>
  );
}
