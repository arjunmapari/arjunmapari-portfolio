import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { GitHubIcon, LinkedInIcon } from '@/components/BrandIcons';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  handleSpotlightMove,
  sanitizeInput,
  validateContactForm,
  type ContactFormValues,
  type ContactValidationErrors,
} from '@/utils/validation';

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string };

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

export function ContactSection() {
  const { site } = usePortfolio();
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const hasEmail = site.email.trim().length > 0;

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field !== 'website' && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitState.status !== 'idle') {
      setSubmitState({ status: 'idle' });
    }
  };

  const handleCopyEmail = async () => {
    if (!hasEmail) return;
    try {
      await navigator.clipboard.writeText(site.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState({
        status: 'error',
        message: 'Please correct the highlighted fields before sending.',
      });
      return;
    }

    const sanitizedPayload = {
      name: sanitizeInput(values.name, 100),
      email: sanitizeInput(values.email, 160),
      subject: sanitizeInput(values.subject, 160),
      message: sanitizeInput(values.message, 4000),
      website: sanitizeInput(values.website, 200),
    };

    setErrors({});
    setSubmitState({ status: 'submitting' });

    try {
      const response = await fetch(site.contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(sanitizedPayload),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? ((await response.json().catch(() => null)) as { error?: string; message?: string; ok?: boolean } | null)
        : null;

      if (!response.ok) {
        const errorMessage =
          data?.error ||
          (response.status === 404 || response.status === 405
            ? 'The contact endpoint (/api/contact) is not active in this local preview. Deploy to Vercel with RESEND_API_KEY and CONTACT_TO_EMAIL, or set VITE_CONTACT_ENDPOINT in .env.'
            : `Unable to send your message right now (HTTP ${response.status}).`);
        setSubmitState({ status: 'error', message: errorMessage });
        return;
      }

      setSubmitState({
        status: 'success',
        message:
          data?.message || 'Thank you — your message has been delivered successfully.',
      });
      setValues(INITIAL_VALUES);
    } catch {
      setSubmitState({
        status: 'error',
        message:
          'Could not reach the message delivery service. Please check your connection or connect via GitHub / LinkedIn below.',
      });
    }
  };

  return (
    <section id="contact" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="07"
          eyebrow="Contact"
          title="Let's build something"
          highlight="meaningful together."
          description="Reach out for collaboration, project discussions, or learning opportunities. Messages submit directly to the configured backend service — never simulated."
        />

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Contact Details Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            onMouseMove={handleSpotlightMove}
            className="lg:col-span-5 glass-panel spotlight-card rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                Direct Channels
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Connect directly via GitHub or LinkedIn, or configure a real email address and backend delivery key in{' '}
                <code className="font-mono text-xs text-[var(--accent-cyan)]">siteConfig.ts</code>.
              </p>
            </div>

            <div className="space-y-3">
              {/* Location */}
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)]">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-violet)]/12 border border-[var(--accent-violet)]/25 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[var(--accent-violet)]" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Location
                  </p>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {site.location}
                  </p>
                </div>
              </div>

              {/* Email (Editable placeholder unless configured) */}
              <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[var(--accent-cyan)]/12 border border-[var(--accent-cyan)]/25 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[var(--accent-cyan)]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Email
                    </p>
                    {hasEmail ? (
                      <a
                        href={`mailto:${site.email}`}
                        className="text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-cyan)] truncate block"
                      >
                        {site.email}
                      </a>
                    ) : (
                      <p className="font-mono text-xs text-[var(--text-muted)] truncate">
                        [Add email in Admin Panel or siteConfig.ts]
                      </p>
                    )}
                  </div>
                </div>
                {hasEmail && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="w-9 h-9 rounded-lg glass-pill flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>

              {/* GitHub */}
              <a
                href={site.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)] hover:border-[var(--accent-indigo)]/45 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-indigo)]/12 border border-[var(--accent-indigo)]/25 flex items-center justify-center shrink-0">
                  <GitHubIcon className="w-4 h-4 text-[var(--text-primary)]" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    GitHub
                  </p>
                  <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors truncate">
                    github.com/{site.githubUsername}
                  </p>
                </div>
              </a>

              {/* LinkedIn */}
              <a
                href={site.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/45 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-500/12 border border-sky-500/25 flex items-center justify-center shrink-0">
                  <LinkedInIcon className="w-4 h-4 text-sky-400" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    LinkedIn
                  </p>
                  <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors truncate">
                    {site.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '')}
                  </p>
                </div>
              </a>
            </div>
          </motion.div>

          {/* Contact Form Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.08 }}
            onMouseMove={handleSpotlightMove}
            className="lg:col-span-7 glass-panel spotlight-card rounded-3xl p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Hidden anti-spam honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="w-full rounded-xl px-4 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="text-xs text-rose-600 dark:text-rose-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="w-full rounded-xl px-4 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="text-xs text-rose-600 dark:text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={160}
                  placeholder="Project collaboration, inquiry, or hello"
                  value={values.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                />
                {errors.subject && (
                  <p id="contact-subject-error" className="text-xs text-rose-600 dark:text-rose-400">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={4000}
                  placeholder="Share a bit about what you're building or would like to discuss..."
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none transition-colors resize-y min-h-[8rem]"
                />
                {errors.message && (
                  <p id="contact-message-error" className="text-xs text-rose-600 dark:text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Honest Submission Status Feedback */}
              <div aria-live="polite" aria-atomic="true">
                {submitState.status === 'success' && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{submitState.message}</span>
                  </div>
                )}
                {submitState.status === 'error' && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{submitState.message}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={submitState.status === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold btn-primary-gradient disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitState.status === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>

                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  Powered by <code className="text-[var(--text-secondary)]">/api/contact</code> (Resend)
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
