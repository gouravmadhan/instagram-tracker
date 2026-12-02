import { useId } from 'react';
import { cn } from '../../lib/cn.js';

// 16px text on phones prevents iOS Safari from zooming the page on focus.
export default function Field({
  label,
  error,
  hint,
  icon: Icon,
  trailing,
  as: Tag = 'input',
  id,
  className,
  inputClassName,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-[13px] font-medium text-fg-muted">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-faint"
          />
        )}
        <Tag
          id={fieldId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full rounded-lg border bg-canvas px-3 text-[16px] text-fg transition-colors placeholder:text-fg-faint sm:text-sm',
            'focus:outline-none',
            Tag === 'input' ? 'h-11 sm:h-10' : 'py-2.5',
            Icon && 'pl-9',
            trailing && 'pr-11',
            error
              ? 'border-danger/60 focus:border-danger focus:ring-2 focus:ring-danger/25'
              : 'border-line hover:border-line-strong focus:border-brand focus:ring-2 focus:ring-brand/30',
            inputClassName
          )}
          {...props}
        />
        {trailing && <div className="absolute right-1 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${fieldId}-hint`} className="mt-1.5 text-xs text-fg-faint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
