import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Briefcase, Calendar, CheckCircle2, GraduationCap, MapPin, PencilLine } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { usePortfolio } from '@/context/PortfolioContext';
import { handleSpotlightMove } from '@/utils/validation';

export function EducationSection() {
  const { education, experiences } = usePortfolio();
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section id="education" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="04"
          eyebrow="Education"
          title="Academic foundation in"
          highlight="Computer Engineering."
          description="Verified academic credentials alongside a clearly marked editable entry for my ongoing undergraduate degree."
          align="center"
        />

        <div ref={timelineRef} className="relative pl-8 sm:pl-12 space-y-8">
          {/* Background spine line */}
          <div
            aria-hidden="true"
            className="absolute left-[11px] sm:left-[19px] top-3 bottom-3 w-[2px] bg-[var(--border-subtle)] rounded-full"
          />
          {/* Scroll-linked luminous spine beam */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: spineScaleY,
              background: 'linear-gradient(180deg, #6366F1 0%, #8B5CF6 50%, #22D3EE 100%)',
            }}
            className="absolute left-[11px] sm:left-[19px] top-3 bottom-3 w-[2px] origin-top rounded-full"
          />

          {/* Experience entries (shown only when real entries are added via Admin) */}
          {experiences.map((exp, index) => (
            <motion.article
              key={exp.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              <div
                aria-hidden="true"
                className="absolute -left-8 sm:-left-12 top-7 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-[var(--bg-primary)] border-[var(--accent-indigo)] shadow-[0_0_20px_rgba(99,102,241,0.45)]"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--accent-indigo)]" />
              </div>

              <div
                onMouseMove={handleSpotlightMove}
                className="glass-panel spotlight-card rounded-3xl p-6 sm:p-8 space-y-4 hover:border-[var(--border-glow)] transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider border bg-indigo-500/12 text-[var(--accent-indigo)] border-indigo-500/30">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>{exp.type}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {exp.startDate} — {exp.current ? 'Present' : exp.endDate}
                        </span>
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] pt-1">
                      {exp.role}
                    </h3>
                    <p className="text-[15px] font-medium text-[var(--text-secondary)]">
                      {exp.organization}
                    </p>
                    {exp.location && (
                      <p className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                        <MapPin className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                        <span>{exp.location}</span>
                      </p>
                    )}
                  </div>
                </div>

                {exp.description && (
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {exp.description}
                  </p>
                )}

                {exp.highlights.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
                    {exp.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                      >
                        <CheckCircle2 className="w-4 h-4 mt-0.5 text-[var(--accent-cyan)] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.article>
          ))}

          {education.map((entry, index) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              {/* Timeline node */}
              <div
                aria-hidden="true"
                className={`absolute -left-8 sm:-left-12 top-7 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-[var(--bg-primary)] ${
                  entry.isEditablePlaceholder
                    ? 'border-dashed border-[var(--accent-violet)]'
                    : 'border-[var(--accent-cyan)] shadow-[0_0_20px_rgba(34,211,238,0.45)]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    entry.isEditablePlaceholder
                      ? 'bg-[var(--accent-violet)]'
                      : 'bg-[var(--accent-cyan)]'
                  }`}
                />
              </div>

              <div
                onMouseMove={handleSpotlightMove}
                className={`glass-panel spotlight-card rounded-3xl p-6 sm:p-8 space-y-5 ${
                  entry.isEditablePlaceholder
                    ? 'border-dashed border-[var(--border-strong)]'
                    : 'hover:border-[var(--border-glow)]'
                } transition-colors`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider border ${
                          entry.isEditablePlaceholder
                            ? 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/30'
                            : 'bg-cyan-400/10 text-[var(--accent-cyan)] border-cyan-400/30'
                        }`}
                      >
                        {entry.isEditablePlaceholder ? (
                          <PencilLine className="w-3 h-3" />
                        ) : (
                          <GraduationCap className="w-3.5 h-3.5" />
                        )}
                        <span>{entry.status}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Passing Year: {entry.passingYear}</span>
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] pt-1">
                      {entry.degree}
                    </h3>
                    <p className="text-[15px] font-medium text-[var(--text-secondary)]">
                      {entry.institution}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                      <MapPin className="w-3.5 h-3.5 text-[var(--accent-indigo)]" />
                      <span>{entry.location}</span>
                    </p>
                  </div>

                  {entry.scoreValue && (
                    <div
                      className={`px-4 py-3 rounded-2xl border text-right min-w-[8.5rem] ${
                        entry.isEditablePlaceholder
                          ? 'bg-slate-500/5 border-dashed border-[var(--border-strong)]'
                          : 'bg-gradient-to-br from-indigo-500/12 to-cyan-400/10 border-[var(--accent-cyan)]/25'
                      }`}
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        {entry.scoreLabel}
                      </p>
                      <p
                        className={`font-display font-bold mt-0.5 ${
                          entry.isEditablePlaceholder
                            ? 'text-xs font-mono text-[var(--text-muted)]'
                            : 'text-2xl text-[var(--text-primary)]'
                        }`}
                      >
                        {entry.scoreValue}
                      </p>
                    </div>
                  )}
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-[var(--border-subtle)]">
                  {entry.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      <CheckCircle2 className="w-4 h-4 mt-0.5 text-[var(--accent-indigo)] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
