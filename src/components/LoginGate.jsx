import { useState } from 'react';
import { Eye, EyeOff, History, ListChecks, Lock, LogIn, Mail, ShieldCheck, UserMinus, UserRound } from 'lucide-react';
import { loginWithPassword, signup } from '../api.js';
import Alert from './ui/Alert.jsx';
import Button from './ui/Button.jsx';
import Field from './ui/Field.jsx';
import SegmentedTabs from './ui/SegmentedTabs.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FEATURES = [
  { icon: UserMinus, text: 'See who doesn’t follow you back, and who you don’t follow back.' },
  { icon: History, text: 'Compare each new export with your last one to spot unfollowers.' },
  { icon: ListChecks, text: 'Keep allow-lists so accounts you’ve checked stay out of your way.' },
  { icon: ShieldCheck, text: 'Your data is private to your account.' },
];

const MODES = [
  { id: 'signin', label: 'Sign in' },
  { id: 'signup', label: 'Create account' },
];

export default function LoginGate({ onAuthenticated }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  function validate() {
    const errs = {};
    if (!email.trim()) errs.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) errs.email = 'Enter a valid email address, like name@example.com.';
    if (!password) errs.password = mode === 'signup' ? 'Choose a password.' : 'Enter your password.';
    else if (mode === 'signup' && password.length < 8) errs.password = 'Use at least 8 characters.';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setBusy(true);
    try {
      const result =
        mode === 'signup' ? await signup(email, password, name) : await loginWithPassword(email, password);
      onAuthenticated(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function changeMode(next) {
    setMode(next);
    setError('');
    setFieldErrors({});
  }

  const clear = (key) => setFieldErrors((f) => ({ ...f, [key]: undefined }));

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Brand panel — desktop only */}
      <section className="relative hidden overflow-hidden border-r border-line bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-brand/15 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <img src="/icon.svg" alt="" className="h-10 w-10 rounded-xl" />
          <span className="font-display text-xl font-semibold text-fg">Followgraph</span>
        </div>

        <div className="relative max-w-lg">
          <h1 className="font-display text-[40px] font-semibold leading-[1.1] tracking-tight text-fg">
            Know who really follows you back.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted">
            Upload your Instagram data export and get a clear picture of your followers, in minutes.
          </p>
          <ul className="mt-8 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/12 text-brand-hover">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="pt-1.5 text-[15px] leading-snug text-fg-muted">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-fg-faint">Followgraph reads only the export file you upload.</p>
      </section>

      {/* Form */}
      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:min-h-0">
        <div className="w-full max-w-[26rem]">
          <div className="mb-7 text-center lg:hidden">
            <img src="/icon.svg" alt="" className="mx-auto mb-4 h-12 w-12 rounded-2xl" />
            <p className="font-display text-xl font-semibold text-fg">Followgraph</p>
          </div>

          <h2 className="font-display text-2xl font-semibold tracking-tight text-fg lg:text-[28px]">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="mt-1.5 text-sm text-fg-muted">
            {mode === 'signin'
              ? 'Sign in to see your latest analysis.'
              : 'Start tracking your followers in a few minutes.'}
          </p>

          <a
            href="/api/auth/login"
            className="mt-6 flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-white text-[15px] font-medium text-slate-900 shadow-sm transition-colors hover:bg-slate-100 active:scale-[.99] sm:h-11"
          >
            <LogIn className="h-[18px] w-[18px]" aria-hidden="true" />
            Continue with Google
          </a>

          <div className="my-6 flex items-center gap-3" role="separator">
            <div className="h-px flex-1 bg-line" />
            <span className="text-xs text-fg-faint">or use your email</span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <SegmentedTabs
            tabs={MODES}
            value={mode}
            onChange={changeMode}
            label="Sign in or create an account"
            idPrefix="auth"
            fill
            className="mb-5"
          />

          <form onSubmit={handleSubmit} noValidate className="space-y-4" id="auth-panel" role="tabpanel">
            {error && (
              <Alert tone="danger" title={mode === 'signup' ? 'Couldn’t create your account' : 'Couldn’t sign you in'}>
                {error}
              </Alert>
            )}
            {mode === 'signup' && (
              <Field
                label="Name (optional)"
                icon={UserRound}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="Your name"
              />
            )}
            <Field
              label="Email"
              icon={Mail}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder="name@example.com"
              value={email}
              error={fieldErrors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                clear('email');
              }}
            />
            <Field
              label="Password"
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
              value={password}
              error={fieldErrors.password}
              hint={mode === 'signup' ? 'Use at least 8 characters.' : undefined}
              onChange={(e) => {
                setPassword(e.target.value);
                clear('password');
              }}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-fg-faint transition-colors hover:text-fg"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              }
            />
            <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
              {mode === 'signup' ? 'Create account' : 'Sign in'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
