import { cn } from '../../lib/cn.js';

// The Instagram export has no profile pictures (and Instagram blocks
// hot-linking them), so we draw a stable initial avatar per username.
function hueFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

export default function Avatar({ name = '?', size = 'md', className }) {
  const initial = (name.match(/[a-z0-9]/i)?.[0] || '?').toUpperCase();
  const hue = hueFor(name);
  const sizes = { sm: 'h-7 w-7 text-[11px]', md: 'h-8 w-8 text-xs', lg: 'h-10 w-10 text-sm' };
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: `hsl(${hue} 38% 20%)`, color: `hsl(${hue} 70% 74%)` }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold',
        sizes[size],
        className
      )}
    >
      {initial}
    </span>
  );
}
