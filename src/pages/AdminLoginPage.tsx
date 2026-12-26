import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { AmbientBackground } from '@/components/AmbientBackground';
import { MonogramMark } from '@/components/BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';
import { useTheme } from '@/hooks/useTheme';

interface AuthProbeResponse {
  configured: boolean;
  authenticated: boolean;
  username?: string;
  canSetupLocally?: boolean;
}

export function AdminLoginPage() {
  useTheme();
  const { site } = usePortfolio();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    ((location.state as { from?: string } | null)?.from &&
    String((location.state as { from?: string }).from).startsWith('/admin')
      ? String((location.state as { from?: string }).from)
      : '/admin') || '/admin';

  const [probe, setProbe] = useState<AuthProbeResponse | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin-auth', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<AuthProbeResponse>) : null))
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setProbe({ configured: false, authenticated: false, canSetupLocally: false });
          return;
        }
        if (data.authenticated) {
          navigate(returnTo, { replace: true });
          return;
        }
        setProbe(data);
      })
      .catch(() => {
        if (!cancelled) {
          setProbe({ configured: false, authenticated: false, canSetupLocally: false });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [navigate, returnTo]);

  const isLocalSetup = Boolean(probe && !probe.configured && probe.canSetupLocally);
  const isUnconfiguredRemote = Boolean(probe && !probe.configured && !probe.canSetupLocally);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim();
    if (cleanUser.length < 2) {
      setError('Please enter your admin username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (isLocalSetup) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: isLocalSetup ? 'setup' : 'login',
          username: cleanUser,
          password,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; authenticated?: boolean; error?: string }
        | null;

      if (!res.ok || !data?.authenticated) {
        setError(data?.error || `Sign-in failed (HTTP ${res.status}).`);
        setSubmitting(false);
        return;
      }

      navigate(returnTo, { replace: true });
    } catch {
      setError('Unable to reach authentication server.');
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-x-clip">
      <AmbientBackground />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <MonogramMark className="w-9 h-9 text-[var(--text-primary)]" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-pill font-mono text-[11px] text-[var(--accent-cyan)]">
            {isLocalSetup ? (
              <>
                <UserPlus className="w-3.5 h-3.5" />
                <span>First-Time Admin Setup</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Protected Admin Access</span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] pt-1">
            {isLocalSetup ? 'Create Admin Account' : 'Portfolio Admin'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isLocalSetup
              ? `Create your local username and password for ${site.name}'s portfolio manager. Stored securely as an scrypt hash in .env.admin.local.`
              : `Sign in to manage projects, certificates, profile media, skills, and education for ${site.name}.`}
          </p>
        </div>

        {!probe ? (
          <div className="py-8 flex items-center justify-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-cyan)]" />
            <span>Checking authentication configuration...</span>
          </div>
        ) : isUnconfiguredRemote ? (
          <div className="rounded-2xl p-5 bg-amber-500/10 border border-amber-500/30 space-y-3 text-sm">
            <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Admin Environment Variables Missing</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Add <code className="font-mono">ADMIN_USERNAME</code> and{' '}
              <code className="font-mono">ADMIN_PASSWORD</code> (plus optional{' '}
              <code className="font-mono">DATABASE_URL</code> for Neon PostgreSQL persistence) in
              Vercel Project Settings → Environment Variables, then redeploy.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. arjunmapari"
                className="w-full rounded-xl px-4 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLocalSetup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLocalSetup ? 'Minimum 8 characters' : 'Enter your password'}
                  className="w-full rounded-xl pl-4 pr-11 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isLocalSetup && (
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-confirm-password"
                  className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl px-4 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold btn-primary-gradient disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isLocalSetup ? 'Saving Account...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  {isLocalSetup ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  <span>{isLocalSetup ? 'Create Account & Enter Admin' : 'Sign In'}</span>
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
