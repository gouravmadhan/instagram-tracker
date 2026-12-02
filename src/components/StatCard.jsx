import { ChevronRight, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { fmtNumber } from '../lib/format.js';

const CHIP = {
  brand: 'bg-brand/12 text-brand-hover',
  success: 'bg-success/12 text-success',
  danger: 'bg-danger/12 text-danger',
  warning: 'bg-warning/12 text-warning',
  info: 'bg-info/12 text-info',
};

/**
 * `delta` is a net change vs. the saved baseline (number) or null.
 * `deltaGood` says whether an increase is good news ('up'), bad news
 * ('down'), or neither (undefined) — it only drives the indicator colour.
 */
export default function StatCard({ icon: Icon, label, value, tone = 'brand', delta, deltaGood, hint, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  const hasDelta = typeof delta === 'number';
  const deltaColor =
    !hasDelta || delta === 0
      ? 'text-fg-faint'
      : deltaGood === undefined
        ? 'text-fg-muted'
        : (delta > 0) === (deltaGood === 'up')
          ? 'text-success'
          : 'text-danger';
  const TrendIcon = !hasDelta || delta === 0 ? Minus : delta > 0 ? TrendingUp : TrendingDown;

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'group/stat flex min-w-0 flex-col rounded-xl border border-line bg-surface p-4 text-left shadow-card',
        onClick && 'transition-colors duration-150 hover:border-line-strong hover:bg-raised'
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', CHIP[tone])}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 text-[13px] leading-tight text-fg-muted">{label}</span>
        {onClick && (
          <ChevronRight
            aria-hidden="true"
            className="hidden h-4 w-4 shrink-0 text-fg-faint transition-transform group-hover/stat:translate-x-0.5 sm:block"
          />
        )}
      </div>
      <p className="mt-3 font-display text-[28px] font-semibold leading-none tabular-nums text-fg sm:text-3xl">
        {typeof value === 'number' ? fmtNumber(value) : value}
      </p>
      <p className={cn('mt-2 flex min-h-[1rem] items-center gap-1 text-xs', hasDelta ? deltaColor : 'text-fg-faint')}>
        {hasDelta && <TrendIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
        <span className="min-w-0 leading-snug">
          {hasDelta ? `${delta > 0 ? '+' : ''}${fmtNumber(delta)} vs baseline` : hint}
        </span>
      </p>
    </Tag>
  );
}
