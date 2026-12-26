import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';

interface AdminSessionInfo {
  configured: boolean;
  authenticated: boolean;
  username?: string;
  canSetupLocally?: boolean;
}

interface AdminAuthGateProps {
  children: (ctx: { username: string; onLogout: () => Promise<void> }) => ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const location = useLocation();
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [username, setUsername] = useState<string>('admin');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin-auth', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<AdminSessionInfo>) : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.authenticated) {
          setUsername(data.username || 'admin');
          setStatus('authenticated');
        } else {
          setStatus('unauthenticated');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('unauthenticated');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin-auth', { method: 'DELETE' });
    } catch {
      // Ignore network errors on logout
    }
    setStatus('unauthenticated');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="w-12 h-12 rounded-2xl glass-pill flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-[var(--accent-cyan)]" />
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-cyan)]" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children({ username, onLogout: handleLogout })}</>;
}
