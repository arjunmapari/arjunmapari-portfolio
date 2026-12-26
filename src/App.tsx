import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { PortfolioProvider } from '@/context/PortfolioContext';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const AdminLoginPage = lazy(() =>
  import('@/pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);

function AdminRouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center gap-2 bg-[var(--bg-primary)] text-[var(--text-secondary)] font-mono text-xs">
      <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-cyan)]" />
      <span>Loading admin workspace...</span>
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/admin/login"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminLoginPage />
                </Suspense>
              }
            />
            <Route
              path="/admin/*"
              element={
                <AdminAuthGate>
                  {({ username, onLogout }) => (
                    <Suspense fallback={<AdminRouteFallback />}>
                      <AdminDashboardPage username={username} onLogout={onLogout} />
                    </Suspense>
                  )}
                </AdminAuthGate>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </PortfolioProvider>
  );
}
