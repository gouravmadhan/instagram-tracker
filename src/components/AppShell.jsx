import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Info, LayoutDashboard, ListChecks, LogOut, UserRound } from 'lucide-react';
import { cn } from '../lib/cn.js';
import Avatar from './ui/Avatar.jsx';
import Button from './ui/Button.jsx';
import IconButton from './ui/IconButton.jsx';
import { Modal } from './ui/Modal.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', short: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/manage', label: 'Manage lists', short: 'Lists', icon: ListChecks },
];

function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/icon.svg" alt="" className="h-8 w-8 rounded-lg" />
      <div className="min-w-0">
        <p className="font-display text-[17px] font-semibold leading-tight text-fg">Followgraph</p>
        {!compact && <p className="text-xs text-fg-faint">Follower &amp; following tracker</p>}
      </div>
    </div>
  );
}

function UserAvatar({ user, size = 36 }) {
  const [broken, setBroken] = useState(false);
  if (user.picture && !broken) {
    return (
      <img
        src={user.picture}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }
  return <Avatar name={user.name || user.email || '?'} size="lg" />;
}

export default function AppShell({ user, onLogout, children }) {
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main"
        className="sr-only rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80]"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
        <Brand />
        <nav aria-label="Main" className="mt-8 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150',
                  isActive ? 'bg-raised text-fg ring-1 ring-line-strong' : 'text-fg-muted hover:bg-raised/60 hover:text-fg'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn('h-[18px] w-[18px]', isActive && 'text-brand-hover')} aria-hidden="true" />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 flex gap-2.5 rounded-lg border border-line bg-raised/50 p-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-fg-faint" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-fg-muted">
            Changes are measured against the last snapshot you saved with “Move current → previous”.
          </p>
        </div>

        <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
          <UserAvatar user={user} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-fg">{user.name}</p>
            <p className="truncate text-xs text-fg-faint">{user.email}</p>
          </div>
          <IconButton label="Sign out" icon={LogOut} tone="danger" onClick={onLogout} />
        </div>
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="pt-safe sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center px-4">
          <Brand compact />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="pb-[calc(5.5rem+env(safe-area-inset-bottom))] focus:outline-none lg:pb-0 lg:pl-64">
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-8 lg:px-10">{children}</div>
      </main>

      {/* Mobile / tablet bottom navigation — reachable with one thumb */}
      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-surface/95 backdrop-blur lg:hidden"
      >
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                isActive ? 'text-brand-hover' : 'text-fg-muted active:text-fg'
              )
            }
          >
            <item.icon className="h-5 w-5" aria-hidden="true" />
            {item.short}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-fg-muted transition-colors active:text-fg"
        >
          <UserRound className="h-5 w-5" aria-hidden="true" />
          Account
        </button>
      </nav>

      <Modal open={accountOpen} onClose={() => setAccountOpen(false)} title="Account" size="sm">
        <div className="flex items-center gap-3 rounded-lg border border-line bg-raised/50 p-3">
          <UserAvatar user={user} size={40} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-fg">{user.name}</p>
            <p className="truncate text-[13px] text-fg-muted">{user.email}</p>
          </div>
        </div>
        <Button
          variant="danger"
          icon={LogOut}
          className="mt-4 w-full"
          onClick={() => {
            setAccountOpen(false);
            onLogout();
          }}
        >
          Sign out
        </Button>
      </Modal>
    </div>
  );
}
