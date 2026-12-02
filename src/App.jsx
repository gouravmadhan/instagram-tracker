import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2, RefreshCw } from 'lucide-react';
import DashboardPage from './pages/DashboardPage.jsx';
import ListsPage from './pages/ListsPage.jsx';
import AppShell from './components/AppShell.jsx';
import LoginGate from './components/LoginGate.jsx';
import PageSkeleton from './components/PageSkeleton.jsx';
import Alert from './components/ui/Alert.jsx';
import Button from './components/ui/Button.jsx';
import { fetchMe, fetchStatus, logout } from './api.js';

export default function App() {
  // undefined = still checking session, null = logged out, object = logged in
  const [user, setUser] = useState(undefined);
  const handleSignedOut = useCallback(() => setUser(null), []);

  useEffect(() => {
    fetchMe()
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas" role="status">
        <img src="/icon.svg" alt="" className="h-12 w-12 rounded-2xl" />
        <Loader2 className="h-5 w-5 animate-spin text-brand-hover" aria-hidden="true" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  if (!user) {
    return <LoginGate onAuthenticated={setUser} />;
  }

  return <Dashboard user={user} onSignedOut={handleSignedOut} />;
}

function Dashboard({ user, onSignedOut }) {
  const location = useLocation();
  const [status, setStatus] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusError, setStatusError] = useState('');

  const refreshStatus = useCallback(async () => {
    try {
      const data = await fetchStatus();
      setStatus(data);
      setStatusError('');
    } catch (err) {
      if (err.message === 'Not authenticated') {
        onSignedOut();
        return;
      }
      setStatusError(err.message);
    } finally {
      setLoadingStatus(false);
    }
  }, [onSignedOut]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  async function handleLogout() {
    await logout().catch(() => {});
    onSignedOut();
  }

  return (
    <AppShell user={user} onLogout={handleLogout}>
      {statusError && (
        <Alert tone="danger" title="Couldn’t reach the API" className="mb-5">
          <p>{statusError}. Check MONGODB_URI is set in your environment.</p>
          <Button
            size="sm"
            variant="secondary"
            icon={RefreshCw}
            className="mt-3"
            onClick={() => {
              setLoadingStatus(true);
              refreshStatus();
            }}
          >
            Try again
          </Button>
        </Alert>
      )}
      <div key={location.pathname} className="animate-page-in">
        {loadingStatus ? (
          <PageSkeleton />
        ) : (
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  status={status}
                  onUploaded={(result) => setStatus(result)}
                  onRefreshStatus={refreshStatus}
                />
              }
            />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/manage" element={<ListsPage onRefreshStatus={refreshStatus} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </div>
    </AppShell>
  );
}
