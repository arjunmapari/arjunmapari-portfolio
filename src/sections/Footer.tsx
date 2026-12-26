import { ArrowUp, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GitHubIcon, LinkedInIcon, MonogramMark } from '@/components/BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';

export function Footer() {
  const { site } = usePortfolio();
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid md:grid-cols-12 gap-10 pb-10 border-b border-[var(--border-subtle)]">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <a href="#home" className="inline-flex items-center gap-3 group">
              <MonogramMark className="w-10 h-10 text-[var(--text-primary)]" />
              <span className="font-display font-semibold tracking-[0.16em] text-sm text-[var(--text-primary)]">
                {site.displayLogo}
              </span>
            </a>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] max-w-sm">
              {site.tagline}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={site.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-indigo)]/45 transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
              </a>
              <a
                href={site.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/45 transition-colors"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)] mb-4">
              Navigation
            </p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
              {site.navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Back to top */}
          <div className="md:col-span-2 flex md:justify-end items-start">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-pill font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/45 transition-colors cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              <span>Top</span>
            </button>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>
            &copy; {year} {site.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <p className="font-mono text-[11px]">{site.location}</p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-cyan)] transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
