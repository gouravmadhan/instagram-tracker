import { useRef, useState } from 'react';
import { FileArchive, Loader2, UploadCloud } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { fmtBytes } from '../lib/format.js';
import Alert from './ui/Alert.jsx';
import { Card } from './ui/Card.jsx';

const STEPS = [
  'On Instagram, open Settings, then Accounts Center → Your information and permissions.',
  'Choose Download your information and select “Followers and following”.',
  'Set the format to JSON and request the download.',
  'Save the ZIP Instagram sends you, then add it here.',
];

const STAGE_LABEL = { reading: 'Reading file…', uploading: 'Uploading and analysing…' };

export default function UploadCard({ variant = 'compact', busy, stage, file, error, onFile }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);
  const hero = variant === 'hero';

  const friendlyError = error?.includes('(413)')
    ? 'This file is too large to upload. Request only “Followers and following” from Instagram to keep the ZIP small.'
    : error;

  return (
    <Card className={cn('p-4 sm:p-5', hero && 'sm:p-6')}>
      {hero && (
        <div className="mb-4 max-w-2xl">
          <h2 className="font-display text-xl font-semibold leading-snug text-fg sm:text-2xl">
            Upload your Instagram export
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
            Add the ZIP from Instagram’s data download and Followgraph will show who isn’t following you back,
            who unfollowed, and what changed.
          </p>
        </div>
      )}
      {!hero && (
        <div className="mb-3">
          <h3 className="font-display text-[15px] font-semibold text-fg">Update your data</h3>
          <p className="mt-0.5 text-[13px] text-fg-muted">Upload a newer export to refresh the analysis.</p>
        </div>
      )}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!busy) onFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition-colors',
          'focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30',
          hero ? 'py-10 sm:py-14' : 'py-6',
          dragOver ? 'border-brand bg-brand/8' : 'border-line-strong bg-raised/40 hover:border-brand/60 hover:bg-raised/70',
          busy && 'pointer-events-none'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".zip,application/zip"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {busy ? (
          <div className="w-full max-w-sm" role="status">
            <div className="mb-3 flex items-center justify-center gap-2.5">
              <Loader2 className="h-5 w-5 animate-spin text-brand-hover" aria-hidden="true" />
              <span className="text-sm font-medium text-fg">{STAGE_LABEL[stage] || 'Working…'}</span>
            </div>
            {file && (
              <p className="mb-3 flex items-center justify-center gap-2 text-[13px] text-fg-muted">
                <FileArchive className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate">{file.name}</span>
                <span className="shrink-0 text-fg-faint">{fmtBytes(file.size)}</span>
              </p>
            )}
            <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div className="h-full w-2/5 animate-indeterminate rounded-full bg-brand" />
            </div>
          </div>
        ) : (
          <>
            <span
              className={cn(
                'mb-3 flex items-center justify-center rounded-full bg-brand/12 text-brand-hover',
                hero ? 'h-14 w-14' : 'h-10 w-10'
              )}
            >
              <UploadCloud className={hero ? 'h-7 w-7' : 'h-5 w-5'} aria-hidden="true" />
            </span>
            <p className="text-sm font-medium text-fg">
              <span className="sm:hidden">Tap to choose your export</span>
              <span className="hidden sm:inline">Drop your Instagram export here, or click to browse</span>
            </p>
            <p className="mt-1 text-xs text-fg-faint">ZIP file in JSON format, up to about 3 MB</p>
          </>
        )}
      </label>

      {friendlyError && (
        <Alert tone="danger" title="Upload failed" className="mt-3">
          {friendlyError}
        </Alert>
      )}

      {hero && (
        <div className="mt-6">
          <h3 className="mb-3 font-display text-[15px] font-semibold text-fg">How to get your export</h3>
          <ol className="grid gap-3 sm:grid-cols-2">
            {STEPS.map((text, i) => (
              <li key={text} className="flex gap-3 rounded-lg border border-line bg-raised/40 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/15 font-display text-xs font-semibold text-brand-hover">
                  {i + 1}
                </span>
                <span className="text-[13px] leading-relaxed text-fg-muted">{text}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}
