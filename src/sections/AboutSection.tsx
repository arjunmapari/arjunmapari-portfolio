import { motion } from 'framer-motion';
import { Compass, Layers, Sparkles, TrendingUp } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { usePortfolio } from '@/context/PortfolioContext';
import { footerHighlights } from '@/data/siteConfig';
import { handleSpotlightMove } from '@/utils/validation';

const iconMap = {
  compass: Compass,
  sparkles: Sparkles,
  layers: Layers,
  trending: TrendingUp,
} as const;

export function AboutSection() {
  const { site, projects } = usePortfolio();
  return (
    <section id="about" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="01"
          eyebrow="About Me"
          title="Engineering fundamentals meet"
          highlight="intelligent exploration."
          description="Passionate about turning software concepts into clean, practical applications while continuously studying Generative AI and multi-agent architectures."
        />

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Primary Editorial Narrative Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={handleSpotlightMove}
            className="lg:col-span-7 glass-panel spotlight-card rounded-3xl p-7 sm:p-10 flex flex-col justify-between gap-8"
          >
            <div className="space-y-5">
              {site.aboutParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'text-lg sm:text-xl leading-relaxed text-[var(--text-primary)] font-medium'
                      : 'text-[15.5px] sm:text-base leading-relaxed text-[var(--text-secondary)]'
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Verified Snapshot Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-7 border-t border-[var(--border-subtle)]">
              {footerHighlights.map((item) => {
                const value =
                  item.label === 'Featured Projects'
                    ? String(projects.filter((p) => p.featured).length).padStart(2, '0')
                    : item.value;
                return (
                  <div key={item.label} className="space-y-1">
                    <p className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      {value}
                    </p>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Engineering Pillars Bento */}
          <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {site.aboutPillars.map((pillar, index) => {
              const Icon = iconMap[pillar.icon];
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseMove={handleSpotlightMove}
                  className="glass-panel spotlight-card rounded-2xl p-5 flex items-start gap-4 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-indigo)]/12 border border-[var(--accent-indigo)]/25 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[var(--accent-cyan)]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
