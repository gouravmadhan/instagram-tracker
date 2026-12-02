import { cn } from '../../lib/cn.js';

const TONES = {
  neutral: 'bg-overlay text-fg-muted',
  brand: 'bg-brand/15 text-brand-hover',
  success: 'bg-success/12 text-success',
  danger: 'bg-danger/12 text-danger',
  warning: 'bg-warning/12 text-warning',
  info: 'bg-info/12 text-info',
};

export default function Badge({ tone = 'neutral', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex min-w-[1.5rem] items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
