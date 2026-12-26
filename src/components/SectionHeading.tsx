import { motion } from 'framer-motion';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  highlight,
  description,
  align = 'left',
}: SectionHeadingProps) {
  const isCenter = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={isCenter ? 'max-w-2xl mx-auto text-center mb-14' : 'max-w-2xl mb-14'}
    >
      <div
        className={`inline-flex items-center gap-2.5 px-3 py-1 rounded-full glass-pill mb-5 ${
          isCenter ? 'mx-auto' : ''
        }`}
      >
        <span className="font-mono text-[11px] font-medium text-[var(--accent-cyan)]">
          {index}
        </span>
        <span className="w-1 h-1 rounded-full bg-[var(--accent-indigo)]" />
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
          {eyebrow}
        </span>
      </div>

      <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.12] text-[var(--text-primary)]">
        {title}{' '}
        {highlight && <span className="gradient-text">{highlight}</span>}
      </h2>

      {description && (
        <p className="mt-4 text-base sm:text-[1.05rem] leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
    </motion.div>
  );
}
