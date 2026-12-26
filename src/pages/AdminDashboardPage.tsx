import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserCog,
  X,
} from 'lucide-react';
import { AmbientBackground } from '@/components/AmbientBackground';
import { MonogramMark } from '@/components/BrandIcons';
import { CertificatesTab } from '@/components/admin/CertificatesTab';
import { EducationExperienceTab } from '@/components/admin/EducationExperienceTab';
import { OverviewTab, type AdminTabId } from '@/components/admin/OverviewTab';
import { ProfileTab } from '@/components/admin/ProfileTab';
import { ProjectsTab } from '@/components/admin/ProjectsTab';
import { SkillsTab } from '@/components/admin/SkillsTab';
import { usePortfolio } from '@/context/PortfolioContext';
import { useTheme } from '@/hooks/useTheme';

interface AdminDashboardPageProps {
  username: string;
  onLogout: () => Promise<void>;
}

export function AdminDashboardPage({ username, onLogout }: AdminDashboardPageProps) {
  const { theme, toggleTheme } = useTheme();
  const { site, projects, achievements, skills, persistenceMode } = usePortfolio();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const totalSkills = skills.reduce((sum, c) => sum + c.skills.length, 0);
  const activeCerts = achievements.filter((a) => !a.isPlaceholder).length;

  const navItems: Array<{
    id: AdminTabId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderGit2, badge: projects.length },
    { id: 'certificates', label: 'Certificates', icon: Award, badge: activeCerts },
    { id: 'profile', label: 'Profile & Media', icon: UserCog },
    { id: 'skills', label: 'Skills', icon: Code2, badge: totalSkills },
    { id: 'education', label: 'Education & Exp', icon: GraduationCap },
  ];

  const handleNotify = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const selectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const activeTitle = navItems.find((item) => item.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="relative min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-clip">
      <AmbientBackground />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/75 backdrop-blur-xl z-30">
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <MonogramMark className="w-9 h-9 text-[var(--text-primary)]" />
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold tracking-wider text-[var(--text-primary)] truncate">
              {site.displayLogo}
            </p>
            <p className="font-mono text-[10.5px] text-[var(--accent-cyan)] truncate">
              Admin · @{username}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-indigo)]/16 text-[var(--text-primary)] border border-[var(--accent-indigo)]/35'
                    : 'text-[var(--text-secondary)] hover:bg-slate-500/10 hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && (
                  <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-slate-500/15 text-[var(--text-muted)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border-subtle)] space-y-2">
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            <span>View Public Portfolio</span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium glass-pill text-rose-600 dark:text-rose-400 hover:border-rose-500/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-50 lg:hidden bg-black/65 backdrop-blur-sm"
          >
            <motion.nav
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[min(85vw,20rem)] h-full bg-[var(--bg-primary)] border-r border-[var(--border-subtle)] p-5 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
                  <span className="font-display font-semibold text-sm tracking-wider">
                    ADMIN PANEL
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close admin menu"
                    className="w-9 h-9 rounded-lg glass-pill flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectTab(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-indigo)]/16 text-[var(--text-primary)] border border-[var(--accent-indigo)]/35'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-[var(--accent-cyan)]" />
                          <span>{item.label}</span>
                        </span>
                        {typeof item.badge === 'number' && (
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
                <Link
                  to="/"
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)]"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                  <span>View Portfolio</span>
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium glass-pill text-rose-500 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 rounded-xl glass-pill flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[var(--text-primary)] truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill font-mono text-[11px] text-[var(--text-secondary)]">
              <span
                className={`w-2 h-2 rounded-full ${
                  persistenceMode === 'browser-draft' ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
              <span>
                {persistenceMode === 'local-disk'
                  ? 'Local Disk DB'
                  : persistenceMode === 'postgres'
                    ? 'Neon Postgres'
                    : 'Browser Draft'}
              </span>
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/"
              className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)]"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              <span>Site</span>
            </Link>
          </div>
        </header>

        {/* Active Tab Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {notice && (
            <div
              role="status"
              className={`flex items-start gap-2.5 p-4 rounded-2xl border text-sm ${
                notice.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
              }`}
            >
              {notice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab onSelectTab={selectTab} onNotify={handleNotify} />
          )}
          {activeTab === 'projects' && <ProjectsTab onNotify={handleNotify} />}
          {activeTab === 'certificates' && <CertificatesTab onNotify={handleNotify} />}
          {activeTab === 'profile' && <ProfileTab onNotify={handleNotify} />}
          {activeTab === 'skills' && <SkillsTab onNotify={handleNotify} />}
          {activeTab === 'education' && <EducationExperienceTab onNotify={handleNotify} />}
        </main>
      </div>
    </div>
  );
}
