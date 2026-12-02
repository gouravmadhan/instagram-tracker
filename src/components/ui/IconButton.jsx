import { cn } from '../../lib/cn.js';
import Tooltip from './Tooltip.jsx';

const TONES = {
  default: 'text-fg-muted hover:text-fg hover:bg-overlay',
  success: 'text-fg-muted hover:text-success hover:bg-success/10',
  danger: 'text-fg-muted hover:text-danger hover:bg-danger/10',
  brand: 'text-fg-muted hover:text-brand-hover hover:bg-brand/10',
};

export default function IconButton({
  label,
  icon: Icon,
  tone = 'default',
  href,
  className,
  disabled,
  ...rest
}) {
  const classes = cn(
    'inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-150 sm:h-8 sm:w-8',
    'disabled:pointer-events-none disabled:opacity-40',
    TONES[tone],
    className
  );
  const icon = <Icon className="h-[18px] w-[18px] sm:h-4 sm:w-4" aria-hidden="true" />;

  return (
    <Tooltip label={label}>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={classes} {...rest}>
          {icon}
        </a>
      ) : (
        <button type="button" aria-label={label} disabled={disabled} className={classes} {...rest}>
          {icon}
        </button>
      )}
    </Tooltip>
  );
}
