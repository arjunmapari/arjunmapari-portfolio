import { useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, Cpu, Database, Layout, Wrench } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { usePortfolio } from '@/context/PortfolioContext';
import { type SkillCategoryId } from '@/data/skills';
import { handleSpotlightMove } from '@/utils/validation';

const categoryIcons: Record<string, typeof Code2> = {
  programming: Code2,
  frontend: Layout,
  database: Database,
  tools: Wrench,
  ai: Cpu,
};

const accentIconClasses = {
  indigo: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/25 bg-indigo-500/10',
  cyan: 'text-cyan-700 dark:text-cyan-400 border-cyan-500/25 bg-cyan-500/10',
  violet: 'text-violet-700 dark:text-violet-400 border-violet-500/25 bg-violet-500/10',
  blue: 'text-blue-700 dark:text-blue-400 border-blue-500/25 bg-blue-500/10',
  gradient:
    'text-cyan-700 dark:text-cyan-300 border-cyan-500/30 bg-gradient-to-br from-indigo-500/15 to-cyan-400/15',
};

export function SkillsSection() {
  const { skills } = usePortfolio();
  const [selected, setSelected] = useState<'all' | SkillCategoryId>('all');

  const visibleCategories =
    selected === 'all' ? skills : skills.filter((cat) => cat.id === selected);

  return (
    <section id="skills" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="[&>div]:mb-0">
            <SectionHeading
              index="02"
              eyebrow="Technical Skills"
              title="Tools & technologies"
              highlight="I build and learn with."
              description="Grouped cleanly by engineering domain — no arbitrary percentage bars, only the stack I actively study and apply."
            />
          </div>

          {/* Interactive Category Filter */}
          <div
            role="tablist"
            aria-label="Filter skill categories"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selected === 'all'}
              onClick={() => setSelected('all')}
              className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                selected === 'all'
                  ? 'bg-[var(--accent-indigo)] text-white shadow-lg shadow-indigo-500/25'
                  : 'glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All
            </button>
            {skills.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selected === cat.id}
                onClick={() => setSelected(cat.id)}
                className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                  selected === cat.id
                    ? 'bg-[var(--accent-indigo)] text-white shadow-lg shadow-indigo-500/25'
                    : 'glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-6 gap-5">
          {visibleCategories.map((category, index) => {
            const Icon = categoryIcons[category.id] ?? Code2;
            const iconStyle = accentIconClasses[category.accent] ?? accentIconClasses.indigo;
            const isAI = category.id === 'ai';
            const spanClass =
              selected !== 'all'
                ? 'md:col-span-2 xl:col-span-6'
                : isAI
                  ? 'md:col-span-2 xl:col-span-3'
                  : category.id === 'tools'
                    ? 'md:col-span-2 xl:col-span-3'
                    : 'md:col-span-1 xl:col-span-2';

            return (
              <motion.article
                key={category.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseMove={handleSpotlightMove}
                className={`${spanClass} glass-panel spotlight-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 group hover:border-[var(--border-strong)] transition-colors`}
              >
                <div className="space-y-4">
                  {/* Top hairline accent */}
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${iconStyle}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {category.index}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                      {category.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {category.subtitle}
                    </p>
                  </div>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {category.skills.map((skill) => {
                    const hasProficiency = Boolean(skill.proficiency);
                    const hasPercent =
                      typeof skill.levelPercent === 'number' &&
                      skill.levelPercent >= 0 &&
                      skill.levelPercent <= 100;

                    return (
                      <li
                        key={skill.name}
                        className="flex flex-col justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-500/[0.06] dark:bg-white/[0.035] border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)]/70 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {skill.name}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--text-muted)] text-right shrink-0">
                            {hasProficiency ? skill.proficiency : skill.tag}
                          </span>
                        </div>
                        {(hasProficiency || hasPercent) && (
                          <div className="space-y-1">
                            {hasProficiency && skill.tag && (
                              <p className="font-mono text-[9.5px] text-[var(--text-muted)]">
                                {skill.tag}
                              </p>
                            )}
                            {hasPercent && (
                              <div className="w-full h-1.5 rounded-full bg-slate-500/15 overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${skill.levelPercent}%`,
                                    background:
                                      'linear-gradient(90deg, #6366F1 0%, #8B5CF6 50%, #22D3EE 100%)',
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
