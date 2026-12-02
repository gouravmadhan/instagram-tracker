import { cn } from '../../lib/cn.js';

export function Card({ as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag
      className={cn('rounded-xl border border-line bg-surface shadow-card', className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ icon: Icon, tone = 'brand', title, description, right, className }) {
  const tones = {
    brand: 'bg-brand/12 text-brand-hover',
    success: 'bg-success/12 text-success',
    danger: 'bg-danger/12 text-danger',
    warning: 'bg-warning/12 text-warning',
    info: 'bg-info/12 text-info',
    muted: 'bg-overlay text-fg-muted',
  };
  return (
    <div className={cn('flex items-start gap-3', className)}>
      {Icon && (
        <span className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', tones[tone])}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-[15px] font-semibold leading-snug text-fg">{title}</h3>
        {description && <p className="mt-0.5 text-[13px] leading-relaxed text-fg-muted">{description}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}
