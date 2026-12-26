import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock3, ExternalLink, FileCheck2, Hash, ShieldCheck, X } from 'lucide-react';
import type { AchievementItem } from '@/data/achievements';

interface CertificateModalProps {
  item: AchievementItem | null;
  onClose: () => void;
}

export function CertificateModal({ item, onClose }: CertificateModalProps) {
  useEffect(() => {
    if (!item) return;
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
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
        >
          <motion.article
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.8)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {item.imageUrl ? (
              <div className="relative bg-slate-950/90 border-b border-[var(--border-subtle)] p-6 flex items-center justify-center min-h-[16rem] max-h-[24rem]">
                <img
                  src={item.imageUrl}
                  alt={item.imageAlt ?? item.title}
                  className="max-h-[20rem] w-auto max-w-full rounded-xl object-contain"
                />
              </div>
            ) : item.certificateUrl && item.certificateUrl.toLowerCase().includes('.pdf') ? (
              <div className="relative bg-slate-950/90 border-b border-[var(--border-subtle)] h-[22rem]">
                <iframe
                  src={item.certificateUrl}
                  title={item.title}
                  className="w-full h-full border-0"
                />
              </div>
            ) : null}

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full font-mono text-[11px] bg-indigo-500/12 text-[var(--accent-indigo)] border border-indigo-500/25">
                  {item.categoryLabel}
                </span>

                {item.status === 'verified' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Details Confirmed</span>
                  </span>
                ) : item.status === 'external' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] bg-cyan-500/12 text-[var(--accent-cyan)] border border-cyan-500/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verify on Provider Portal</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] bg-amber-500/12 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    <Clock3 className="w-3.5 h-3.5" />
                    <span>Pending Identification</span>
                  </span>
                )}
              </div>

              <div>
                <h3
                  id="certificate-modal-title"
                  className="text-2xl font-semibold text-[var(--text-primary)]"
                >
                  {item.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[var(--accent-cyan)]">{item.issuer}</p>
              </div>

              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.description}
              </p>

              {(item.issueDate || item.credentialId) && (
                <div className="flex flex-wrap gap-3 text-xs font-mono text-[var(--text-secondary)]">
                  {item.issueDate && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-500/8 border border-[var(--border-subtle)]">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                      <span>Issued: {item.issueDate}</span>
                    </span>
                  )}
                  {item.credentialId && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-500/8 border border-[var(--border-subtle)]">
                      <Hash className="w-3.5 h-3.5 text-[var(--accent-violet)]" />
                      <span>ID: {item.credentialId}</span>
                    </span>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
                {item.certificateUrl && (
                  <a
                    href={item.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <FileCheck2 className="w-4 h-4 text-[var(--accent-cyan)]" />
                    <span>View Certificate</span>
                  </a>
                )}

                {item.verificationUrl && (
                  <a
                    href={item.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="w-3.5 h-3.5" />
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
