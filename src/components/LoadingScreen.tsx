import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MonogramMark } from './BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';

const SESSION_KEY = 'arjun-intro-seen';

export function LoadingScreen() {
  const { site } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage error
      }
    }, 820);

    return () => window.clearTimeout(timer);
  }, [visible, prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading portfolio"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--bg-primary)]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <MonogramMark className="w-16 h-16 text-[var(--text-primary)]" />
            <div className="text-center">
              <p className="font-display text-sm font-semibold tracking-[0.28em] text-[var(--text-primary)]">
                {site.displayLogo}
              </p>
              <div className="mt-3 w-36 h-[2px] rounded-full bg-slate-500/20 overflow-hidden">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full"
                  style={{
                    background: 'linear-gradient(90deg, #6366F1, #8B5CF6, #22D3EE)',
                  }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
