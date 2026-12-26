import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock3,
  Cloud,
  ExternalLink,
  FileCheck2,
  Hash,
  Maximize2,
  PlusCircle,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { CertificateModal } from '@/components/CertificateModal';
import { SectionHeading } from '@/components/SectionHeading';
import {
  achievementCategoryMeta,
  type AchievementCategory,
  type AchievementItem,
} from '@/data/achievements';
import { usePortfolio } from '@/context/PortfolioContext';
import { handleSpotlightMove } from '@/utils/validation';

const iconByCategory: Record<AchievementCategory, typeof Award> = {
  aws: Cloud,
  certifications: Award,
  'online-learning': BookOpen,
  academic: Trophy,
};

type CategoryFilter = 'all' | AchievementCategory;

export function AchievementsSection() {
  const { achievements } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [previewItem, setPreviewItem] = useState<AchievementItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Calculate category counts automatically from the centralized achievements array
  const categoryStats = useMemo(() => {
    const map: Record<
      AchievementCategory,
      { verified: number; external: number; pending: number; activeTotal: number }
    > = {
      aws: { verified: 0, external: 0, pending: 0, activeTotal: 0 },
      certifications: { verified: 0, external: 0, pending: 0, activeTotal: 0 },
      'online-learning': { verified: 0, external: 0, pending: 0, activeTotal: 0 },
      academic: { verified: 0, external: 0, pending: 0, activeTotal: 0 },
    };

    for (const item of achievements) {
      const bucket = map[item.category];
      if (item.status === 'verified' && !item.isPlaceholder) {
        bucket.verified += 1;
        bucket.activeTotal += 1;
      } else if (item.status === 'external' && !item.isPlaceholder) {
        bucket.external += 1;
        bucket.activeTotal += 1;
      } else {
        bucket.pending += 1;
      }
    }
    return map;
  }, [achievements]);

  const totalActiveCredentials = useMemo(
    () =>
      Object.values(categoryStats).reduce((sum, entry) => sum + entry.activeTotal, 0),
    [categoryStats],
  );

  const visibleItems = useMemo(
    () =>
      selectedCategory === 'all'
        ? achievements
        : achievements.filter((item) => item.category === selectedCategory),
    [selectedCategory, achievements],
  );

  return (
    <section id="achievements" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="[&>div]:mb-0">
            <SectionHeading
              index="05"
              eyebrow="Achievements & Certifications"
              title="Credentials, badges &"
              highlight="academic milestones."
              description="Verified certificates, Google Skills badges, and academic records alongside transparent pending slots where automated inspection is restricted."
            />
          </div>

          {/* Interactive Category Filter Pills with automatic counts */}
          <div
            role="tablist"
            aria-label="Filter achievements and certifications"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[var(--accent-indigo)] text-white shadow-lg shadow-indigo-500/25'
                  : 'glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>All</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  selectedCategory === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-500/15 text-[var(--text-muted)]'
                }`}
              >
                {totalActiveCredentials}
              </span>
            </button>

            {achievementCategoryMeta.map((cat) => {
              const stat = categoryStats[cat.id];
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-indigo)] text-white shadow-lg shadow-indigo-500/25'
                      : 'glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-500/15 text-[var(--text-muted)]'
                    }`}
                  >
                    {stat.activeTotal}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Overview Strip (Clickable quick filters) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {achievementCategoryMeta.map((cat, idx) => {
            const Icon = iconByCategory[cat.id];
            const stat = categoryStats[cat.id];
            const isSelected = selectedCategory === cat.id;

            let summaryLabel = 'No credentials added';
            if (stat.verified > 0 && stat.external > 0) {
              summaryLabel = `${stat.verified} confirmed · ${stat.external} linked`;
            } else if (stat.verified > 0) {
              summaryLabel = `${stat.verified} confirmed`;
            } else if (stat.external > 0) {
              summaryLabel = `${stat.external} linked`;
            }

            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                }
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className={`rounded-2xl p-4 glass-pill flex items-start gap-3.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent-cyan)]/60 bg-[var(--accent-indigo)]/10'
                    : 'hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-indigo)]/12 border border-[var(--accent-indigo)]/25 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[var(--accent-cyan)]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {cat.label}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5">
                    {summaryLabel}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Credentials & Achievements Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item, idx) => {
            const Icon = iconByCategory[item.category];
            const showImage = Boolean(item.imageUrl) && !brokenImages[item.id];
            const isPending = item.isPlaceholder || item.status === 'pending';

            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx, 5) * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseMove={handleSpotlightMove}
                className={`glass-panel spotlight-card rounded-3xl overflow-hidden flex flex-col justify-between ${
                  isPending
                    ? 'border-dashed border-[var(--border-strong)] opacity-90'
                    : 'hover:border-[var(--accent-cyan)]/45'
                } transition-colors`}
              >
                <div>
                  {/* Certificate / Badge Thumbnail Preview or PDF Preview Trigger */}
                  {showImage && item.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      aria-label={`Preview ${item.title}`}
                      className={`relative w-full aspect-[16/10] overflow-hidden border-b border-[var(--border-subtle)] group cursor-pointer block ${
                        item.imageFit === 'contain'
                          ? 'bg-gradient-to-br from-slate-900 via-[#0B1120] to-slate-950 p-5'
                          : 'bg-slate-950'
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt ?? item.title}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                          item.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                        }`}
                      />
                      <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white border border-white/15 backdrop-blur-md flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ) : item.certificateUrl && item.certificateUrl.toLowerCase().includes('.pdf') ? (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      aria-label={`Preview PDF for ${item.title}`}
                      className="relative w-full aspect-[16/10] overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-br from-slate-900 via-[#0B1120] to-slate-950 flex flex-col items-center justify-center gap-2 p-6 group cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[var(--accent-indigo)]/15 border border-[var(--accent-indigo)]/35 flex items-center justify-center">
                        <FileCheck2 className="w-6 h-6 text-[var(--accent-cyan)]" />
                      </div>
                      <span className="font-mono text-xs text-slate-300">PDF Certificate</span>
                      <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white border border-white/15 backdrop-blur-md flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ) : null}

                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10.5px] border ${
                          isPending
                            ? 'bg-slate-500/8 text-[var(--text-muted)] border-[var(--border-strong)]'
                            : 'bg-cyan-400/10 text-[var(--accent-cyan)] border-cyan-400/30'
                        }`}
                      >
                        {isPending ? (
                          <PlusCircle className="w-3 h-3" />
                        ) : (
                          <Icon className="w-3 h-3" />
                        )}
                        <span>{item.categoryLabel}</span>
                      </span>

                      {item.status === 'verified' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10.5px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Confirmed</span>
                        </span>
                      ) : item.status === 'external' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10.5px] bg-cyan-500/10 text-[var(--accent-cyan)] border border-cyan-500/25">
                          <ShieldCheck className="w-3 h-3" />
                          <span>External Link</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10.5px] bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25">
                          <Clock3 className="w-3 h-3" />
                          <span>Pending</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[var(--accent-indigo)]">
                        {item.issuer}
                      </p>
                    </div>

                    {(item.issueDate || item.credentialId) && (
                      <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                        {item.issueDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[var(--accent-cyan)]" />
                            <span>{item.issueDate}</span>
                          </span>
                        )}
                        {item.credentialId && (
                          <span className="inline-flex items-center gap-1">
                            <Hash className="w-3 h-3 text-[var(--accent-violet)]" />
                            <span>ID: {item.credentialId}</span>
                          </span>
                        )}
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                {(item.certificateUrl || item.verificationUrl || isPending) && (
                  <div className="px-6 pb-6 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2.5">
                    {item.certificateUrl && (
                      <a
                        href={item.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                        <span>View Certificate</span>
                      </a>
                    )}

                    {item.verificationUrl && (
                      <a
                        href={item.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold ${
                          isPending
                            ? 'glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            : 'btn-primary-gradient'
                        }`}
                      >
                        <span>
                          {isPending ? 'Open LinkedIn Media' : 'Verify Credential'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {isPending && !item.verificationUrl && (
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        Configure in <code>src/data/achievements.ts</code>
                      </p>
                    )}
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>

      <CertificateModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </section>
  );
}
