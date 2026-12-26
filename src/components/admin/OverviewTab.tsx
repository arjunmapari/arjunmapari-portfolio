import { useState } from 'react';
import {
  Award,
  Code2,
  Database,
  Download,
  ExternalLink,
  Eye,
  FolderGit2,
  Plus,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';

export type AdminTabId =
  | 'overview'
  | 'projects'
  | 'certificates'
  | 'profile'
  | 'skills'
  | 'education';

interface OverviewTabProps {
  onSelectTab: (tab: AdminTabId) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function OverviewTab({ onSelectTab, onNotify }: OverviewTabProps) {
  const {
    projects,
    achievements,
    skills,
    profileViews,
    persistenceMode,
    overrides,
    resetOverrides,
  } = usePortfolio();
  const [confirmReset, setConfirmReset] = useState(false);

  const totalSkills = skills.reduce((sum, cat) => sum + cat.skills.length, 0);
  const activeCertificates = achievements.filter((item) => !item.isPlaceholder).length;

  const stats = [
    {
      label: 'Total Projects',
      value: projects.length,
      sub: `${projects.filter((p) => p.featured).length} featured`,
      icon: FolderGit2,
      tab: 'projects' as AdminTabId,
      accent: 'text-indigo-500 bg-indigo-500/12 border-indigo-500/25',
    },
    {
      label: 'Certificates & Badges',
      value: activeCertificates,
      sub: `${achievements.filter((a) => a.isPlaceholder).length} pending slots`,
      icon: Award,
      tab: 'certificates' as AdminTabId,
      accent: 'text-cyan-500 bg-cyan-500/12 border-cyan-500/25',
    },
    {
      label: 'Total Skills',
      value: totalSkills,
      sub: `${skills.length} categories`,
      icon: Code2,
      tab: 'skills' as AdminTabId,
      accent: 'text-violet-500 bg-violet-500/12 border-violet-500/25',
    },
    {
      label: 'Profile Views',
      value: profileViews === null ? '—' : profileViews,
      sub:
        profileViews === null
          ? 'Connect DB to persist remotely'
          : 'Unique session views recorded',
      icon: Eye,
      tab: 'overview' as AdminTabId,
      accent: 'text-emerald-500 bg-emerald-500/12 border-emerald-500/25',
    },
  ];

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(overrides, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolioOverrides.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'Exported portfolioOverrides.json.');
  };

  const handleReset = async () => {
    const res = await resetOverrides();
    setConfirmReset(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? 'Portfolio restored to default data.' : res.message);
  };

  return (
    <div className="space-y-6">
      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onSelectTab(stat.tab)}
              className="glass-panel rounded-2xl p-4 sm:p-5 text-left space-y-3 hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${stat.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] mt-0.5">
                  {stat.label}
                </p>
                <p className="font-mono text-[10.5px] text-[var(--text-muted)] mt-1 truncate">
                  {stat.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Persistence & Quick Actions */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[var(--accent-cyan)]" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Storage & Live Sync Status
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {persistenceMode === 'local-disk'
              ? 'Running on your local Vite backend. Every edit, uploaded image, or PDF certificate saves immediately to disk (src/data/portfolioOverrides.json & public/uploads/) and updates the live portfolio.'
              : persistenceMode === 'postgres'
                ? 'Connected to Neon PostgreSQL via /api/portfolio. Changes persist across devices and update the public site in real time.'
                : 'Running in static browser preview mode (no remote DATABASE_URL configured on Vercel). Changes preview live in this browser; export portfolioOverrides.json or add DATABASE_URL in Vercel for cloud persistence.'}
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              <span>Export JSON Backup</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-indigo)]" />
              <span>Open Live Site</span>
            </a>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium glass-pill text-rose-600 dark:text-rose-400 hover:border-rose-500/40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Overrides</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-2 rounded-xl text-xs glass-pill text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => onSelectTab('projects')}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl glass-pill text-left hover:border-[var(--accent-cyan)]/40 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Add or Edit Projects
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('certificates')}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl glass-pill text-left hover:border-[var(--accent-cyan)]/40 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-[var(--accent-indigo)] shrink-0" />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Upload Certificates / Badges
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl glass-pill text-left hover:border-[var(--accent-cyan)]/40 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[var(--accent-violet)] shrink-0" />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Update Photo, Resume & Bio
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
