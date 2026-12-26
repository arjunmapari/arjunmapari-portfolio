import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight, Download, MapPin, Sparkles, Terminal } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, MonogramMark } from '@/components/BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';

export function HeroSection() {
  const { site } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const [interestIndex, setInterestIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  // Subtle GPU-composited 3D tilt on profile glass card
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [7, -7]), {
    stiffness: 180,
    damping: 22,
  });

  useEffect(() => {
    if (prefersReduced || site.rotatingInterests.length === 0) return;
    const timer = window.setInterval(() => {
      setInterestIndex((prev) => (prev + 1) % site.rotatingInterests.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, site.rotatingInterests.length]);

  const activeInterest =
    site.rotatingInterests[interestIndex % Math.max(1, site.rotatingInterests.length)] || '';

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleCardLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-center pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-pill text-xs sm:text-[13px] font-medium text-[var(--text-secondary)]"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
              </span>
              <span>{site.availabilityBadge}</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <h1 className="text-[2.65rem] sm:text-6xl xl:text-[4.35rem] font-bold leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
                Hi, I&apos;m{' '}
                <span className="gradient-text inline-block">{site.name}</span>
              </h1>

              <p className="font-mono text-sm sm:text-base text-[var(--accent-cyan)] tracking-wide">
                {site.title}
              </p>

              <p className="text-xl sm:text-2xl font-display font-medium text-[var(--text-primary)]/90 max-w-2xl mx-auto lg:mx-0">
                &ldquo;{site.tagline}&rdquo;
              </p>
            </motion.div>

            {/* Animated Focus Line */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-1.5 sm:gap-2.5"
              aria-live="polite"
            >
              <span className="inline-flex items-center gap-2 shrink-0">
                <Terminal className="w-4 h-4 text-[var(--accent-violet)] shrink-0" />
                <span className="font-mono text-xs sm:text-sm text-[var(--text-muted)]">
                  Exploring:
                </span>
              </span>
              <div className="relative h-6 overflow-hidden w-full max-w-[20rem] sm:max-w-none sm:w-[22rem] text-center sm:text-left">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeInterest}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 font-mono text-xs sm:text-sm font-medium text-[var(--text-primary)] truncate"
                  >
                    {activeInterest}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1"
            >
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold btn-primary-gradient"
              >
                <span>Explore My Projects</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <a
                href={site.resumeUrl}
                download={site.resumeFileName}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:-translate-y-0.5 transition-all"
              >
                <Download className="w-4 h-4 text-[var(--accent-cyan)]" />
                <span>Download Resume</span>
              </a>
            </motion.div>

            {/* Social Row & Location */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3"
            >
              <div className="flex items-center gap-2.5">
                <a
                  href={site.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Arjun Mapari on GitHub"
                  className="w-11 h-11 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-indigo)]/50 hover:-translate-y-0.5 transition-all"
                >
                  <GitHubIcon className="w-[18px] h-[18px]" />
                </a>
                <a
                  href={site.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Arjun Mapari on LinkedIn"
                  className="w-11 h-11 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 hover:-translate-y-0.5 transition-all"
                >
                  <LinkedInIcon className="w-[18px] h-[18px]" />
                </a>
              </div>

              <span className="h-5 w-px bg-[var(--border-subtle)] hidden sm:block" />

              <span className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                <MapPin className="w-4 h-4 text-[var(--accent-violet)]" />
                <span>{site.location}</span>
              </span>
            </motion.div>
          </div>

          {/* Right Profile Frame Column (Replaceable image slot) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center"
          >
            <div
              ref={cardRef}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              style={{ perspective: 1000 }}
              className="relative w-full max-w-[23rem] sm:max-w-[25rem]"
            >
              {/* Soft rear glow ring */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2.25rem] opacity-60 blur-2xl"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(99,102,241,0.38), rgba(139,92,246,0.28), rgba(34,211,238,0.32))',
                }}
              />

              <motion.div
                style={prefersReduced ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="relative rounded-[2rem] p-[1px] bg-gradient-to-br from-indigo-500/60 via-violet-500/35 to-cyan-400/60 shadow-2xl"
              >
                <div className="relative rounded-[1.95rem] overflow-hidden bg-[var(--bg-secondary)] aspect-[4/5] flex flex-col items-center justify-center p-6 sm:p-8 pb-24">
                  {/* Optional Cover Backdrop Image or Subtle Geometric Grid */}
                  {site.coverImage ? (
                    <>
                      <img
                        src={site.coverImage}
                        alt={site.coverImageAlt}
                        className="absolute inset-0 w-full h-full object-cover opacity-35"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-[var(--bg-secondary)]/30 via-[var(--bg-secondary)]/55 to-[var(--bg-secondary)]/95"
                      />
                    </>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-dot-grid opacity-55"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute w-64 h-64 sm:w-72 sm:h-72 -translate-y-7 rounded-full border border-indigo-400/20"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute w-80 h-80 sm:w-[22rem] sm:h-[22rem] -translate-y-7 rounded-full border border-dashed border-cyan-400/20"
                  />

                  {site.profileImage ? (
                    <div className="relative z-10 -translate-y-3 flex flex-col items-center gap-4">
                      <div className="relative p-1.5 rounded-full bg-gradient-to-br from-indigo-500/80 via-violet-500/60 to-cyan-400/80 shadow-[0_20px_50px_-15px_rgba(99,102,241,0.55)]">
                        <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full overflow-hidden bg-[var(--bg-primary)]">
                          <img
                            src={site.profileImage}
                            alt={site.profileImageAlt}
                            className="w-full h-full object-cover object-center scale-[1.09]"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="relative z-10 flex flex-col items-center text-center gap-5">
                        <div className="relative">
                          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-indigo-500/25 via-violet-500/20 to-cyan-400/25 blur-xl" />
                          <MonogramMark className="relative w-28 h-28 text-[var(--text-primary)]" />
                        </div>

                        <div className="space-y-1.5">
                          <p className="font-display text-lg font-semibold text-[var(--text-primary)] tracking-wide">
                            {site.displayLogo}
                          </p>
                          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-cyan)]">
                            Profile Photo Slot
                          </p>
                        </div>

                        <p className="text-xs leading-relaxed text-[var(--text-muted)] max-w-[16rem] rounded-xl px-3.5 py-2 border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]">
                          Replace via{' '}
                          <code className="font-mono text-[11px] text-[var(--text-secondary)]">
                            siteConfig.profileImage
                          </code>{' '}
                          in <code className="font-mono text-[11px]">src/data/siteConfig.ts</code>
                        </p>
                      </div>
                    </>
                  )}

                  {/* Minimal floating glass badge */}
                  <div className="absolute bottom-5 left-5 right-5 z-10 flex items-center justify-between px-4 py-3 rounded-2xl glass-pill">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--text-muted)]">
                        Diploma 2026
                      </p>
                      <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                        Computer Engineering
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent-cyan)]/12 border border-[var(--accent-cyan)]/25">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                      <span className="font-mono text-xs font-semibold text-[var(--accent-cyan)]">
                        91.12%
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        aria-label="Scroll to About section"
        className="mt-12 lg:mt-16 mx-auto inline-flex flex-col items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors group"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.22em]">Scroll</span>
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-7 h-11 rounded-full border border-[var(--border-strong)] flex items-center justify-center group-hover:border-[var(--accent-cyan)]/60 transition-colors"
        >
          <ArrowDown className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
        </motion.span>
      </motion.a>
    </section>
  );
}
