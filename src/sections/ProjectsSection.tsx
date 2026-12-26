import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Code2,
  Loader2,
  Maximize2,
  RefreshCw,
  Sparkles,
  Star,
} from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { ProjectModal } from '@/components/ProjectModal';
import { GitHubIcon } from '@/components/BrandIcons';
import {
  projectFilters,
  type ProjectCategory,
  type ProjectItem,
} from '@/data/projects';
import { usePortfolio } from '@/context/PortfolioContext';
import { useGitHubProjects } from '@/hooks/useGitHubProjects';
import { handleSpotlightMove } from '@/utils/validation';

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_MORE_STEP = 6;

export function ProjectsSection() {
  const { site, projects: configuredProjects } = usePortfolio();
  const { projects, syncStatus, syncNote } = useGitHubProjects(
    site.githubUsername,
    configuredProjects,
  );
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      all: projects.length,
      web: 0,
      android: 0,
      'ai-ml': 0,
      backend: 0,
    };
    for (const p of projects) {
      counts[p.category] += 1;
    }
    return counts;
  }, [projects]);

  const filtered = useMemo(
    () => (filter === 'all' ? projects : projects.filter((project) => project.category === filter)),
    [filter, projects],
  );

  const visibleProjects = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const remainingCount = Math.max(0, filtered.length - visibleCount);
  const canCollapse = visibleCount > INITIAL_VISIBLE_COUNT && filtered.length > INITIAL_VISIBLE_COUNT;

  const handleSelectFilter = (category: ProjectCategory) => {
    setFilter(category);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  return (
    <section id="projects" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="[&>div]:mb-0">
            <SectionHeading
              index="03"
              eyebrow="Featured Projects"
              title="Real repositories built &"
              highlight="synced from GitHub."
              description="Live public projects from github.com/arjunmapari — excluding forks, archived, and empty repositories, with technologies extracted from each repository's code and README."
            />
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3">
            {/* Live GitHub Sync Status Pill */}
            <div
              aria-live="polite"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill font-mono text-[11px] text-[var(--text-secondary)]"
            >
              {syncStatus === 'loading' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-cyan)]" />
                  <span>Syncing repositories from GitHub...</span>
                </>
              ) : syncStatus === 'synced' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>{syncNote}</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3 h-3 text-amber-500" />
                  <span>{syncNote}</span>
                </>
              )}
            </div>

            {/* Category Filters */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
            >
              {projectFilters.map((item) => {
                const count = categoryCounts[item.id];
                const isSelected = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectFilter(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-indigo)] text-white shadow-lg shadow-indigo-500/25'
                        : 'glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-500/15 text-[var(--text-muted)]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
            <p className="text-base font-medium text-[var(--text-primary)]">
              No public repositories found under this category yet.
            </p>
            <button
              type="button"
              onClick={() => handleSelectFilter('all')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs glass-pill text-[var(--accent-cyan)] cursor-pointer"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-7">
            {visibleProjects.map((project, index) => {
              const showFallbackThumb = brokenImages[project.id];
              const visibleStack = project.techStack.slice(0, 5);
              const extraTechCount = Math.max(0, project.techStack.length - visibleStack.length);

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(index, 5) * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseMove={handleSpotlightMove}
                  className="glass-panel spotlight-card rounded-3xl overflow-hidden flex flex-col group hover:border-[var(--border-glow)] transition-colors"
                >
                  {/* Project Preview Thumbnail */}
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    aria-label={`Inspect details for ${project.title}`}
                    className="relative aspect-[16/9] w-full overflow-hidden bg-[#060A14] text-left cursor-pointer block"
                  >
                    {!showFallbackThumb ? (
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0B1120] via-[#060A14] to-[#0F172A]">
                        <Code2 className="w-10 h-10 text-cyan-400 mb-3 opacity-80" />
                        <p className="font-display text-lg font-semibold text-white">
                          {project.title}
                        </p>
                        <p className="font-mono text-xs text-slate-400 mt-1">
                          {project.primaryLanguage ?? project.categoryLabel}
                        </p>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/85 via-[#05070D]/15 to-transparent" />

                    {/* Top Corner Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {project.featured && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10.5px] font-semibold uppercase tracking-wider bg-indigo-500/85 text-white border border-cyan-300/40 backdrop-blur-md shadow-lg shadow-indigo-500/25">
                            <Sparkles className="w-3 h-3 text-cyan-200" />
                            <span>Featured</span>
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full font-mono text-[11px] font-medium bg-black/65 text-cyan-300 border border-cyan-400/25 backdrop-blur-md">
                          {project.categoryLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {typeof project.stars === 'number' && project.stars > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[11px] bg-black/65 text-amber-300 border border-amber-400/25 backdrop-blur-md">
                            <Star className="w-3 h-3 fill-amber-300" />
                            <span>{project.stars}</span>
                          </span>
                        )}
                        <span className="w-9 h-9 rounded-full bg-black/65 text-white border border-white/15 backdrop-blur-md flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Bottom Left Language / Repo Label */}
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-[0.12em] bg-black/65 text-slate-200 border border-white/10 backdrop-blur-sm">
                        {project.previewLabel}
                      </span>
                      {project.primaryLanguage && (
                        <span className="px-2.5 py-1 rounded-md font-mono text-[10px] bg-black/65 text-cyan-300 border border-white/10 backdrop-blur-sm">
                          {project.primaryLanguage}
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Card Content */}
                  <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-6">
                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <p className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                          {site.githubUsername}/{project.repoName}
                        </p>
                        <h3 className="text-2xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="text-left cursor-pointer"
                          >
                            {project.title}
                          </button>
                        </h3>
                      </div>

                      <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-5">
                      {/* Verified Technology Badges */}
                      <div className="flex flex-wrap gap-2">
                        {visibleStack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded-lg font-mono text-[11px] text-[var(--text-secondary)] bg-slate-500/[0.08] dark:bg-white/[0.04] border border-[var(--border-subtle)]"
                          >
                            {tech}
                          </span>
                        ))}
                        {extraTechCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="px-2.5 py-1 rounded-lg font-mono text-[11px] text-[var(--accent-cyan)] bg-[var(--accent-cyan)]/10 border border-[var(--accent-cyan)]/25 cursor-pointer"
                          >
                            +{extraTechCount} more
                          </button>
                        )}
                      </div>

                      {/* Actual GitHub & Live Demo Actions */}
                      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2.5">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                        >
                          <GitHubIcon className="w-3.5 h-3.5" />
                          <span>Source Code</span>
                        </a>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="ml-auto font-mono text-[11px] text-[var(--accent-cyan)] hover:underline cursor-pointer"
                        >
                          Details →
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Load More / Show Fewer Controls */}
        {(hasMore || canCollapse) && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold glass-pill text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <span>Load More Projects ({remainingCount} more)</span>
                <ChevronDown className="w-4 h-4 text-[var(--accent-cyan)]" />
              </button>
            )}
            {canCollapse && !hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-mono text-xs glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>Show Fewer</span>
                <ChevronUp className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
