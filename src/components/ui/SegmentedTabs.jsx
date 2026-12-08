import { cn } from '../../lib/cn.js';

/**
 * Accessible tab strip. A two-column grid by default (so nothing scrolls
 * sideways), becoming a compact inline strip from `xl` up — the sidebar
 * leaves too little room for one row between `lg` and `xl`. `fill` keeps the
 * grid at every width (used for the two-option sign-in toggle). Supports arrow-key navigation.
 */
export default function SegmentedTabs({ tabs, value, onChange, label, idPrefix = 'tab', className, fill = false }) {
  function onKeyDown(e) {
    const index = tabs.findIndex((t) => t.id === value);
    let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[next].id);
    document.getElementById(`${idPrefix}-${tabs[next].id}`)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1', !fill && 'xl:inline-flex', className)}
    >
      {tabs.map((t, i) => {
        const active = t.id === value;
        const loneLast = !fill && tabs.length % 2 === 1 && i === tabs.length - 1;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            id={`${idPrefix}-${t.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              'flex min-h-[44px] min-w-0 items-center justify-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150',
              !fill && 'xl:min-h-[36px]',
              loneLast && 'col-span-2 xl:col-span-1',
              active ? 'bg-raised text-fg shadow-sm ring-1 ring-line-strong' : 'text-fg-muted hover:text-fg'
            )}
          >
            {Icon && <Icon className={cn('h-4 w-4 shrink-0', active && 'text-brand-hover')} aria-hidden="true" />}
            <span className="truncate">
              <span className="sm:hidden">{t.shortLabel || t.label}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </span>
            {t.count != null && (
              <span
                className={cn(
                  'rounded-full px-1.5 text-xs tabular-nums',
                  active ? 'bg-brand/20 text-brand-hover' : 'bg-overlay text-fg-faint'
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
