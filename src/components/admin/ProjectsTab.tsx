import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Edit3,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { GitHubIcon } from '@/components/BrandIcons';
import { MediaUploadField } from '@/components/admin/MediaUploadField';
import { usePortfolio } from '@/context/PortfolioContext';
import { type ProjectCategory, type ProjectItem } from '@/data/projects';

interface ProjectsTabProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const CATEGORY_OPTIONS: Array<{ value: Exclude<ProjectCategory, 'all'>; label: string }> = [
  { value: 'web', label: 'Web Development' },
  { value: 'android', label: 'Android' },
  { value: 'ai-ml', label: 'AI/ML' },
  { value: 'backend', label: 'Backend' },
];

const EMPTY_FORM: ProjectItem = {
  id: '',
  repoName: '',
  title: '',
  category: 'web',
  categoryLabel: 'Web Development',
  shortDescription: '',
  longDescription: '',
  highlights: [],
  techStack: [],
  image: '',
  imageAlt: '',
  previewLabel: 'Project Preview',
  githubUrl: '',
  liveUrl: '',
  featured: true,
  primaryLanguage: '',
};

export function ProjectsTab({ onNotify }: ProjectsTabProps) {
  const { projects, overrides, saveOverrides, deleteMedia } = usePortfolio();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [techInput, setTechInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.repoName.toLowerCase().includes(q) ||
      p.techStack.some((t) => t.toLowerCase().includes(q))
    );
  });

  const openCreate = () => {
    setIsNew(true);
    setEditing({ ...EMPTY_FORM, id: `proj-${Date.now()}` });
    setTechInput('');
    setHighlightsInput('');
  };

  const openEdit = (item: ProjectItem) => {
    setIsNew(false);
    setEditing({ ...item });
    setTechInput(item.techStack.join(', '));
    setHighlightsInput(item.highlights.join('\n'));
  };

  const handleDelete = async (item: ProjectItem) => {
    setSaving(true);
    const nextProjects = projects.filter((p) => p.id !== item.id);
    const res = await saveOverrides({ ...overrides, projects: nextProjects });
    if (res.ok && item.image) {
      await deleteMedia(item.image);
    }
    setSaving(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? `Deleted "${item.title}".` : res.message);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const title = editing.title.trim();
    if (!title) {
      onNotify('error', 'Project title is required.');
      return;
    }

    const catLabel =
      CATEGORY_OPTIONS.find((c) => c.value === editing.category)?.label ?? 'Web Development';

    const techStack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const highlights = highlightsInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const slug =
      editing.repoName.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const finalItem: ProjectItem = {
      ...editing,
      title,
      repoName: slug,
      categoryLabel: catLabel,
      shortDescription: editing.shortDescription.trim(),
      longDescription: (editing.longDescription || editing.shortDescription).trim(),
      techStack: techStack.length > 0 ? techStack : [editing.primaryLanguage || catLabel],
      highlights: highlights.length > 0 ? highlights : [editing.shortDescription.trim()].filter(Boolean),
      imageAlt: editing.imageAlt.trim() || `${title} preview`,
      githubUrl: editing.githubUrl.trim(),
      liveUrl: editing.liveUrl?.trim() || undefined,
      primaryLanguage: editing.primaryLanguage?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    const nextProjects = isNew
      ? [finalItem, ...projects]
      : projects.map((p) => (p.id === finalItem.id ? finalItem : p));

    setSaving(true);
    const res = await saveOverrides({ ...overrides, projects: nextProjects });
    setSaving(false);

    if (res.ok) {
      setEditing(null);
      onNotify('success', isNew ? `Added project "${title}".` : `Updated "${title}".`);
    } else {
      onNotify('error', res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or stack..."
            className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm glass-pill text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Add / Edit Form Panel */}
      {editing && (
        <form
          onSubmit={handleSubmit}
          className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5 border border-[var(--accent-cyan)]/40"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {isNew ? 'Add New Project' : `Edit: ${editing.title}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Cancel editing"
              className="w-9 h-9 rounded-xl glass-pill flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Swasthsethu"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Repo Slug / Identifier
              </label>
              <input
                type="text"
                value={editing.repoName}
                onChange={(e) => setEditing({ ...editing, repoName: e.target.value })}
                placeholder="e.g. Swasthsethu"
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
                    category: e.target.value as Exclude<ProjectCategory, 'all'>,
                  })
                }
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Primary Language
              </label>
              <input
                type="text"
                value={editing.primaryLanguage || ''}
                onChange={(e) => setEditing({ ...editing, primaryLanguage: e.target.value })}
                placeholder="e.g. TypeScript, Java, Python"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Short Description *
            </label>
            <textarea
              rows={2}
              required
              value={editing.shortDescription}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              placeholder="Concise summary displayed on project cards..."
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Full Case Study Description
            </label>
            <textarea
              rows={3}
              value={editing.longDescription}
              onChange={(e) => setEditing({ ...editing, longDescription: e.target.value })}
              placeholder="Detailed overview shown when inspecting the project modal..."
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Technologies (comma separated)
              </label>
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="React, TypeScript, PostgreSQL, Tailwind CSS"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Key Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={highlightsInput}
                onChange={(e) => setHighlightsInput(e.target.value)}
                placeholder="Role-based dashboards&#10;PostgreSQL persistence"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          <MediaUploadField
            label="Project Screenshot / Thumbnail"
            target="project"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            value={editing.image}
            onChange={(url) => setEditing({ ...editing, image: url })}
            hint="16:9 recommended"
            previewShape="wide"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                GitHub Source URL
              </label>
              <input
                type="url"
                value={editing.githubUrl}
                onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                placeholder="https://github.com/arjunmapari/..."
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Live Demo URL (optional)
              </label>
              <input
                type="url"
                value={editing.liveUrl || ''}
                onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                placeholder="https://your-demo.vercel.app/"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              className="w-4 h-4 rounded accent-indigo-500"
            />
            <span>Mark as Featured Project</span>
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isNew ? 'Create Project' : 'Save Project'}</span>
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

      {/* Responsive Project Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5">
              <div className="w-full sm:w-32 aspect-[16/10] sm:aspect-square rounded-xl overflow-hidden bg-slate-950 shrink-0 border border-[var(--border-subtle)]">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-mono text-xs text-slate-500">
                    No Image
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {item.featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] bg-indigo-500/20 text-[var(--accent-indigo)] border border-indigo-500/30">
                      <Sparkles className="w-2.5 h-2.5" />
                      Featured
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full font-mono text-[10px] bg-cyan-500/12 text-[var(--accent-cyan)] border border-cyan-500/25">
                    {item.categoryLabel}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                  {item.shortDescription}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-md font-mono text-[10px] bg-slate-500/10 text-[var(--text-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {item.githubUrl && (
                  <a
                    href={item.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
                  >
                    <GitHubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-cyan)] hover:underline"
                  >
                    <span>Demo</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass-pill text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/40 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass-pill text-rose-600 dark:text-rose-400 hover:border-rose-500/40 cursor-pointer"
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
