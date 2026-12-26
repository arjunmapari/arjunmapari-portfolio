import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Layers, Sparkles, Star, X } from 'lucide-react';
import type { ProjectItem } from '@/data/projects';
import { usePortfolio } from '@/context/PortfolioContext';
import { GitHubIcon } from './BrandIcons';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { site } = usePortfolio();
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
        >
          <motion.article
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.8)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <img
                src={project.image}
                alt={project.imageAlt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-secondary)] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2">
                {project.featured && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider bg-indigo-500/85 text-white border border-cyan-300/40 backdrop-blur-md">
                    <Sparkles className="w-3 h-3 text-cyan-200" />
                    <span>Featured</span>
                  </span>
                )}
                <span className="px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider bg-black/65 text-cyan-300 border border-cyan-400/25 backdrop-blur-md">
                  {project.categoryLabel}
                </span>
                {project.primaryLanguage && (
                  <span className="px-3 py-1 rounded-full font-mono text-[11px] bg-black/60 text-slate-200 border border-white/15 backdrop-blur-md">
                    {project.primaryLanguage}
                  </span>
                )}
                {typeof project.stars === 'number' && project.stars > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-[11px] bg-black/65 text-amber-300 border border-amber-400/25 backdrop-blur-md">
                    <Star className="w-3 h-3 fill-amber-300" />
                    <span>{project.stars}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)] mb-1">
                  {site.githubUsername}/{project.repoName}
                </p>
                <h3
                  id="project-modal-title"
                  className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
                >
                  {project.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                  {project.longDescription}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] mb-3">
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                  <span>Verified Repository Highlights</span>
                </div>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] rounded-xl p-3 bg-slate-500/5 border border-[var(--border-subtle)]"
                    >
                      <CheckCircle2 className="w-4 h-4 mt-0.5 text-[var(--accent-cyan)] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] mb-3">
                  Technology Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1.5 rounded-lg font-mono text-xs text-[var(--text-primary)] bg-[var(--accent-indigo)]/10 border border-[var(--accent-indigo)]/25"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {project.topics && project.topics.length > 0 && (
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.15em] text-[var(--text-muted)] mb-2.5">
                    GitHub Topics
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.topics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2.5 py-1 rounded-md font-mono text-[11px] text-[var(--text-secondary)] bg-slate-500/10 border border-[var(--border-subtle)]"
                      >
                        #{topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>View Source on GitHub</span>
                </a>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium btn-primary-gradient"
                  >
                    <span>Open Live Demo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
