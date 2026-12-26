import { useState, type FormEvent } from 'react';
import {
  Calendar,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { MediaUploadField } from '@/components/admin/MediaUploadField';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  achievementCategoryMeta,
  type AchievementCategory,
  type AchievementItem,
  type CredentialStatus,
} from '@/data/achievements';

interface CertificatesTabProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_CERT: AchievementItem = {
  id: '',
  category: 'certifications',
  categoryLabel: 'Technical Certification',
  title: '',
  issuer: '',
  issueDate: '',
  credentialId: '',
  description: '',
  status: 'verified',
  isPlaceholder: false,
  imageUrl: '',
  imageAlt: '',
  imageFit: 'contain',
  certificateUrl: '',
  verificationUrl: '',
};

const LABEL_MAP: Record<AchievementCategory, string> = {
  certifications: 'Technical Certification',
  'online-learning': 'Online Learning',
  academic: 'Academic Achievement',
  aws: 'AWS Learning Badge',
};

export function CertificatesTab({ onNotify }: CertificatesTabProps) {
  const { achievements, overrides, saveOverrides, deleteMedia } = usePortfolio();
  const [filter, setFilter] = useState<'all' | AchievementCategory>('all');
  const [editing, setEditing] = useState<AchievementItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const visible =
    filter === 'all' ? achievements : achievements.filter((a) => a.category === filter);

  const openCreate = () => {
    setIsNew(true);
    setEditing({ ...EMPTY_CERT, id: `cert-${Date.now()}` });
  };

  const openEdit = (item: AchievementItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const handleDelete = async (item: AchievementItem) => {
    setSaving(true);
    const next = achievements.filter((a) => a.id !== item.id);
    const res = await saveOverrides({ ...overrides, achievements: next });
    if (res.ok) {
      if (item.imageUrl) await deleteMedia(item.imageUrl);
      if (item.certificateUrl && item.certificateUrl !== item.imageUrl) {
        await deleteMedia(item.certificateUrl);
      }
    }
    setSaving(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? `Removed "${item.title}".` : res.message);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.issuer.trim()) {
      onNotify('error', 'Certificate title and issuing organization are required.');
      return;
    }

    const finalItem: AchievementItem = {
      ...editing,
      title: editing.title.trim(),
      issuer: editing.issuer.trim(),
      categoryLabel: LABEL_MAP[editing.category],
      issueDate: editing.issueDate?.trim() || undefined,
      credentialId: editing.credentialId?.trim() || undefined,
      description: editing.description.trim(),
      imageUrl: editing.imageUrl?.trim() || undefined,
      imageAlt: editing.imageAlt?.trim() || `${editing.title.trim()} credential`,
      certificateUrl: editing.certificateUrl?.trim() || undefined,
      verificationUrl: editing.verificationUrl?.trim() || undefined,
      isPlaceholder: editing.status === 'pending' ? editing.isPlaceholder : false,
    };

    const next = isNew
      ? [finalItem, ...achievements]
      : achievements.map((a) => (a.id === finalItem.id ? finalItem : a));

    setSaving(true);
    const res = await saveOverrides({ ...overrides, achievements: next });
    setSaving(false);

    if (res.ok) {
      setEditing(null);
      onNotify('success', isNew ? `Added "${finalItem.title}".` : `Updated "${finalItem.title}".`);
    } else {
      onNotify('error', res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs cursor-pointer ${
              filter === 'all'
                ? 'bg-[var(--accent-indigo)] text-white'
                : 'glass-pill text-[var(--text-secondary)]'
            }`}
          >
            All ({achievements.length})
          </button>
          {achievementCategoryMeta.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs cursor-pointer ${
                filter === cat.id
                  ? 'bg-[var(--accent-indigo)] text-white'
                  : 'glass-pill text-[var(--text-secondary)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Certificate / Achievement</span>
        </button>
      </div>

      {/* Add / Edit Form */}
      {editing && (
        <form
          onSubmit={handleSubmit}
          className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5 border border-[var(--accent-cyan)]/40"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {isNew ? 'Add Certificate / Achievement' : `Edit: ${editing.title}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close form"
              className="w-9 h-9 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Certificate / Achievement Name *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. AWS Cloud Practitioner"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Issuing Organization *
              </label>
              <input
                type="text"
                required
                value={editing.issuer}
                onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                placeholder="e.g. Amazon Web Services, Google Skills"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    category: e.target.value as AchievementCategory,
                  })
                }
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              >
                {achievementCategoryMeta.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Verification Status
              </label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as CredentialStatus,
                  })
                }
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              >
                <option value="verified">Confirmed (Verified Details)</option>
                <option value="external">External Portal Link</option>
                <option value="pending">Pending Identification</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Issue Date
              </label>
              <input
                type="text"
                value={editing.issueDate || ''}
                onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
                placeholder="e.g. Dec 20, 2026"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Credential ID (optional)
              </label>
              <input
                type="text"
                value={editing.credentialId || ''}
                onChange={(e) => setEditing({ ...editing, credentialId: e.target.value })}
                placeholder="e.g. 198226830"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Description
            </label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="Skills covered or achievement details..."
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MediaUploadField
              label="Certificate / Badge Image"
              target="certificate"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              value={editing.imageUrl || ''}
              onChange={(url) => setEditing({ ...editing, imageUrl: url })}
              hint="PNG, JPG, WEBP, SVG"
              previewShape="wide"
            />

            <MediaUploadField
              label="Certificate File / PDF (View Certificate)"
              target="certificate"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              value={editing.certificateUrl || ''}
              onChange={(url) => setEditing({ ...editing, certificateUrl: url })}
              hint="PDF or Image"
              previewShape="document"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Credential Verification URL
              </label>
              <input
                type="url"
                value={editing.verificationUrl || ''}
                onChange={(e) => setEditing({ ...editing, verificationUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Image Fit
              </label>
              <select
                value={editing.imageFit || 'contain'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    imageFit: e.target.value as 'contain' | 'cover',
                  })
                }
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              >
                <option value="contain">Contain (best for badges)</option>
                <option value="cover">Cover (full card bleed)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isNew ? 'Add Credential' : 'Save Credential'}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-xl text-xs glass-pill text-[var(--text-secondary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Credential Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((item) => (
          <article
            key={item.id}
            className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-950 border border-[var(--border-subtle)] shrink-0 flex items-center justify-center p-1.5">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <FileText className="w-6 h-6 text-[var(--accent-cyan)] opacity-75" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-full font-mono text-[10px] bg-cyan-500/10 text-[var(--accent-cyan)] border border-cyan-500/25">
                    {item.categoryLabel}
                  </span>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--accent-indigo)] truncate">{item.issuer}</p>
                </div>
              </div>

              {item.issueDate && (
                <p className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                  <Calendar className="w-3 h-3 text-[var(--accent-cyan)]" />
                  <span>{item.issueDate}</span>
                </p>
              )}
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {item.verificationUrl && (
                  <a
                    href={item.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-cyan)] hover:underline"
                  >
                    <span>Verify</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs glass-pill text-[var(--text-primary)] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs glass-pill text-rose-600 dark:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
