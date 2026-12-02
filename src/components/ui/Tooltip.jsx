import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Rendered in a portal with fixed positioning so scrolling list containers
// can't clip it. Hover-capable devices only; touch users rely on aria-labels.
export default function Tooltip({ label, children }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);

  const show = useCallback(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const above = r.top > 48;
    setPos({
      left: Math.min(Math.max(r.left + r.width / 2, 56), window.innerWidth - 56),
      top: above ? r.top - 8 : r.bottom + 8,
      above,
    });
  }, []);
  const hide = useCallback(() => setPos(null), []);

  return (
    <span
      ref={ref}
      className="inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {pos &&
        createPortal(
          <span
            aria-hidden="true"
            style={{ left: pos.left, top: pos.top }}
            className={`pointer-events-none fixed z-[70] -translate-x-1/2 animate-fade-in whitespace-nowrap rounded-md border border-line-strong bg-overlay px-2 py-1 text-xs font-medium text-fg shadow-pop ${
              pos.above ? '-translate-y-full' : ''
            }`}
          >
            {label}
          </span>,
          document.body
        )}
    </span>
  );
}
