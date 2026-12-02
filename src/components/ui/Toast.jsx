import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const ToastContext = createContext(null);
let nextId = 1;

const STYLES = {
  success: { icon: CheckCircle2, color: 'text-success', ring: 'border-success/25' },
  error: { icon: AlertCircle, color: 'text-danger', ring: 'border-danger/30' },
  info: { icon: Info, color: 'text-info', ring: 'border-info/25' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, duration) => {
      const id = nextId++;
      setToasts((list) => [...list.slice(-2), { id, type, message }]);
      timers.current.set(id, setTimeout(() => dismiss(id), duration));
    },
    [dismiss]
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => clearTimeout(t));
  }, []);

  // Success toasts disappear after 3 seconds; errors linger so they can be read.
  const api = useMemo(
    () => ({
      success: (m) => push('success', m, 3000),
      error: (m) => push('error', m, 6000),
      info: (m) => push('info', m, 3500),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] flex flex-col gap-2 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-5 sm:w-[22rem]"
      >
        {toasts.map((t) => {
          const s = STYLES[t.type];
          const Icon = s.icon;
          return (
            <div
              key={t.id}
              role={t.type === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex animate-toast-in items-start gap-3 rounded-xl border bg-overlay px-3.5 py-3 shadow-pop',
                s.ring
              )}
            >
              <Icon className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', s.color)} aria-hidden="true" />
              <p className="min-w-0 flex-1 break-words text-sm leading-snug text-fg">{t.message}</p>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-fg-faint transition-colors hover:bg-raised hover:text-fg"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
