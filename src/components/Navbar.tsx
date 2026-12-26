import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { useActiveSection } from '@/hooks/useActiveSection';
import type { Theme } from '@/hooks/useTheme';
import { MonogramMark } from './BrandIcons';

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const { site } = usePortfolio();
  const sectionIds = site.navLinks.map((link) => link.id);
  const activeId = useActiveSection(sectionIds);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled ? 'py-3' : 'py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between gap-4 rounded-2xl px-4 sm:px-5 h-16 transition-all duration-300 ${
              scrolled
                ? 'glass-panel shadow-[0_12px_40px_-16px_rgba(0,0,0,0.45)]'
                : 'bg-transparent border border-transparent'
            }`}
          >
            {/* Brand Logo */}
            <a
              href="#home"
              className="flex items-center gap-2.5 group shrink-0"
              aria-label="Arjun Mapari — Back to top"
            >
              <MonogramMark className="w-9 h-9 text-[var(--text-primary)] transition-transform duration-300 group-hover:scale-105" />
              <span className="font-display font-semibold text-sm tracking-[0.14em] text-[var(--text-primary)] whitespace-nowrap">
                {site.displayLogo}
              </span>
            </a>

            {/* Desktop Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-0.5 rounded-full p-1 glass-pill"
            >
              {site.navLinks.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    className={`relative px-3.5 py-1.5 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--accent-indigo)]/15 dark:bg-white/10 border border-[var(--accent-indigo)]/30 dark:border-white/15"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <a
                href={site.resumeUrl}
                download={site.resumeFileName}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-xl text-[13px] font-medium btn-primary-gradient whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Resume</span>
              </a>
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-drawer"
                className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-[min(85vw,22rem)] bg-[var(--bg-primary)] border-l border-[var(--border-subtle)] p-6 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[var(--border-subtle)]">
                <span className="font-display font-semibold tracking-[0.14em] text-sm text-[var(--text-primary)]">
                  {site.displayLogo}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-lg glass-pill flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-1 py-6 flex-1 overflow-y-auto">
                {site.navLinks.map((link, index) => {
                  const isActive = activeId === link.id;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-indigo)]/15 text-[var(--text-primary)] border border-[var(--accent-indigo)]/30'
                          : 'text-[var(--text-secondary)] hover:bg-slate-500/10 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        0{index + 1}
                      </span>
                    </a>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                <a
                  href={site.resumeUrl}
                  download={site.resumeFileName}
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium btn-primary-gradient"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>
                <p className="text-center font-mono text-[11px] text-[var(--text-muted)]">
                  {site.location}
                </p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
