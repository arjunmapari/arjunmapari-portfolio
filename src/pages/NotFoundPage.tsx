import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import { AmbientBackground } from '@/components/AmbientBackground';
import { MonogramMark } from '@/components/BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';

export function NotFoundPage() {
  const { site } = usePortfolio();
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center overflow-hidden">
      <AmbientBackground />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass-panel rounded-3xl p-8 sm:p-12 max-w-lg w-full space-y-6"
      >
        <div className="flex justify-center">
          <MonogramMark className="w-14 h-14 text-[var(--text-primary)]" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)] inline-flex items-center gap-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Route Not Found</span>
          </p>
          <h1 className="font-display text-7xl sm:text-8xl font-bold gradient-text leading-none">
            404
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] pt-2">
            The page you&apos;re looking for doesn&apos;t exist or has been moved. Return to{' '}
            {site.name}&apos;s portfolio to explore projects and skills.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold btn-primary-gradient"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>
      </motion.div>
    </div>
  );
}
