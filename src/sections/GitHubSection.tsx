import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  BookMarked,
  GitFork,
  Star,
  Users,
} from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { GitHubIcon } from '@/components/BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';
import { useGitHubData, type ContributionDay } from '@/hooks/useGitHubData';
import { formatRelativeDate, handleSpotlightMove } from '@/utils/validation';

const levelColor: Record<ContributionDay['level'], string> = {
  0: 'var(--contrib-0)',
  1: 'var(--contrib-1)',
  2: 'var(--contrib-2)',
  3: 'var(--contrib-3)',
  4: 'var(--contrib-4)',
};

export function GitHubSection() {
  const { site, projects } = usePortfolio();
  const { profile, repos, contributions, totalContributions, loading, profileError, contribError } =
    useGitHubData(site.githubUsername);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  const knownRepos = useMemo(
    () =>
      projects.slice(0, 6).map((p) => ({
        name: p.repoName,
        description: p.shortDescription,
        url: p.githubUrl,
      })),
    [projects],
  );

  // Organize daily contributions into calendar week columns (Sunday -> Saturday)
  const weeks = useMemo(() => {
    if (contributions.length === 0) return [];
    const grouped: Array<Array<ContributionDay | null>> = [];
    let currentWeek: Array<ContributionDay | null> = [];

    const firstDate = new Date(contributions[0].date);
    const startOffset = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getUTCDay();
    for (let i = 0; i < startOffset; i++) {
      currentWeek.push(null);
    }

    for (const day of contributions) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        grouped.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      grouped.push(currentWeek);
    }
    return grouped;
  }, [contributions]);

  return (
    <section id="github" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="[&>div]:mb-0">
            <SectionHeading
              index="06"
              eyebrow="GitHub Activity"
              title="Open-source footprint &"
              highlight="live repository feed."
              description="Synced directly from the public GitHub API — no simulated contribution heatmaps or fabricated repository statistics."
            />
          </div>

          <a
            href={site.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold glass-pill text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 transition-colors w-fit shrink-0"
          >
            <GitHubIcon className="w-4 h-4" />
            <span>View GitHub Profile</span>
            <ArrowUpRight className="w-4 h-4 text-[var(--accent-cyan)]" />
          </a>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Profile Summary Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            onMouseMove={handleSpotlightMove}
            className="lg:col-span-4 glass-panel spotlight-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`GitHub avatar of ${profile.login}`}
                  loading="lazy"
                  className="w-16 h-16 rounded-2xl object-cover border border-[var(--border-strong)]"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[var(--accent-indigo)]/15 border border-[var(--accent-indigo)]/30 flex items-center justify-center">
                  <GitHubIcon className="w-7 h-7 text-[var(--text-primary)]" />
                </div>
              )}

              <div className="min-w-0">
                <p className="font-display text-lg font-semibold text-[var(--text-primary)] truncate">
                  {profile?.name || site.name}
                </p>
                <a
                  href={site.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-[var(--accent-cyan)] hover:underline"
                >
                  @{site.githubUsername}
                </a>
              </div>
            </div>

            {loading ? (
              <div className="space-y-2.5 animate-pulse" aria-label="Loading GitHub profile">
                <div className="h-4 rounded bg-slate-500/15 w-5/6" />
                <div className="h-4 rounded bg-slate-500/15 w-2/3" />
                <div className="grid grid-cols-2 gap-3 pt-3">
                  <div className="h-16 rounded-xl bg-slate-500/12" />
                  <div className="h-16 rounded-xl bg-slate-500/12" />
                </div>
              </div>
            ) : profile ? (
              <>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {profile.bio || 'Exploring software development, automation, and Generative AI on GitHub.'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl p-4 bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-xs mb-1">
                      <BookMarked className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                      <span>Public Repos</span>
                    </div>
                    <p className="font-display text-2xl font-bold text-[var(--text-primary)]">
                      {profile.public_repos}
                    </p>
                  </div>
                  <div className="rounded-2xl p-4 bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-xs mb-1">
                      <Users className="w-3.5 h-3.5 text-[var(--accent-violet)]" />
                      <span>Followers</span>
                    </div>
                    <p className="font-display text-2xl font-bold text-[var(--text-primary)]">
                      {profile.followers}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl p-4 bg-slate-500/[0.06] border border-dashed border-[var(--border-strong)] space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-700 dark:text-amber-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Live metrics unavailable</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {profileError || 'Could not reach the GitHub API right now.'} No fabricated numbers are shown.
                </p>
              </div>
            )}

            <a
              href={site.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient"
            >
              <span>Follow @{site.githubUsername}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>

          {/* Contribution Calendar Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.06 }}
            onMouseMove={handleSpotlightMove}
            className="lg:col-span-8 glass-panel spotlight-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  Contribution Calendar
                </h3>
                <p className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
                  {loading
                    ? 'Fetching live contribution history...'
                    : totalContributions !== null
                      ? `${totalContributions} contributions in the last year`
                      : 'Live source: github-contributions-api'}
                </p>
              </div>

              {hoveredDay && (
                <span className="px-3 py-1 rounded-full font-mono text-[11px] bg-[var(--accent-indigo)]/15 text-[var(--accent-cyan)] border border-[var(--accent-indigo)]/30">
                  {hoveredDay.count} on {formatRelativeDate(hoveredDay.date)}
                </span>
              )}
            </div>

            {loading ? (
              <div className="h-32 rounded-2xl bg-slate-500/10 animate-pulse" />
            ) : weeks.length > 0 ? (
              <div className="space-y-3">
                <div className="overflow-x-auto pb-2">
                  <div className="inline-flex gap-[3px]" role="img" aria-label="GitHub contribution heatmap">
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-[3px]">
                        {week.map((day, dIdx) =>
                          day ? (
                            <button
                              key={day.date}
                              type="button"
                              aria-label={`${day.count} contributions on ${day.date}`}
                              onMouseEnter={() => setHoveredDay(day)}
                              onFocus={() => setHoveredDay(day)}
                              onMouseLeave={() => setHoveredDay(null)}
                              onBlur={() => setHoveredDay(null)}
                              style={{ backgroundColor: levelColor[day.level] }}
                              className="w-[11px] h-[11px] rounded-[3px] transition-transform hover:scale-125 focus:scale-125 cursor-pointer"
                            />
                          ) : (
                            <span key={`pad-${wIdx}-${dIdx}`} className="w-[11px] h-[11px]" />
                          ),
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  <span>Past 12 months</span>
                  <div className="flex items-center gap-1.5">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                      <span
                        key={lvl}
                        className="w-2.5 h-2.5 rounded-[2px]"
                        style={{ backgroundColor: levelColor[lvl] }}
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl p-6 bg-slate-500/[0.05] border border-dashed border-[var(--border-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Contribution graph unavailable in this session
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {contribError || 'Unable to load contribution data right now.'} View live activity directly on GitHub rather than relying on placeholder stats.
                  </p>
                </div>
                <a
                  href={site.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-mono text-xs glass-pill text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)]/40 shrink-0"
                >
                  <span>Open GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </motion.div>
        </div>

        {/* Public Repository Showcase */}
        <div className="mt-8">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {repos.length > 0 ? 'Latest Public Repositories' : 'Known Project Repositories'}
            </h3>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {repos.length > 0 ? 'Live via GitHub API' : 'Direct links'}
            </span>
          </div>

          {repos.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {repos.map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[var(--accent-cyan)]/40 transition-colors group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors truncate">
                        {repo.name}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0" />
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                      {repo.description || 'Repository hosted on GitHub.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] pt-3 border-t border-[var(--border-subtle)]">
                    <span className="truncate">{repo.language || 'Repository'}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3 h-3" />
                        {repo.forks_count}
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {knownRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel rounded-2xl p-5 flex items-start justify-between gap-4 hover:border-[var(--accent-cyan)]/40 transition-colors group"
                >
                  <div className="space-y-1.5 min-w-0">
                    <p className="font-mono text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors truncate">
                      {repo.name}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {repo.description}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
