// Tiny class-name joiner: cn('a', cond && 'b', ['c']) -> 'a b c'
export function cn(...parts) {
  return parts.flat(Infinity).filter(Boolean).join(' ');
}
