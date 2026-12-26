import { useState, type FormEvent } from 'react';
import { Edit3, FolderPlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  type SkillCategory,
  type SkillItem,
  type SkillProficiency,
} from '@/data/skills';

interface SkillsTabProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const PROFICIENCY_OPTIONS: Array<{ value: '' | SkillProficiency; label: string }> = [
  { value: '', label: 'None (Tag Only)' },
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
  { value: 'Expert', label: 'Expert' },
];

export function SkillsTab({ onNotify }: SkillsTabProps) {
  const { skills, overrides, saveOverrides } = usePortfolio();
  const [saving, setSaving] = useState(false);

  // Skill editor state
  const [skillTargetCatId, setSkillTargetCatId] = useState<string | null>(null);
  const [editingSkillIndex, setEditingSkillIndex] = useState<number | null>(null);
  const [skillForm, setSkillForm] = useState<SkillItem>({
    name: '',
    tag: '',
    proficiency: undefined,
    levelPercent: undefined,
  });

  // Category creator state
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatTitle, setNewCatTitle] = useState('');
  const [newCatSubtitle, setNewCatSubtitle] = useState('');
  const [newCatAccent, setNewCatAccent] = useState<SkillCategory['accent']>('indigo');

  const persistCategories = async (nextCategories: SkillCategory[], msg: string) => {
    setSaving(true);
    const res = await saveOverrides({ ...overrides, skills: nextCategories });
    setSaving(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? msg : res.message);
    return res.ok;
  };

  const openAddSkill = (catId: string) => {
    setSkillTargetCatId(catId);
    setEditingSkillIndex(null);
    setSkillForm({ name: '', tag: '', proficiency: undefined, levelPercent: undefined });
  };

  const openEditSkill = (catId: string, idx: number, item: SkillItem) => {
    setSkillTargetCatId(catId);
    setEditingSkillIndex(idx);
    setSkillForm({ ...item });
  };

  const handleSaveSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!skillTargetCatId) return;
    if (!skillForm.name.trim()) {
      onNotify('error', 'Skill name is required.');
      return;
    }

    const cleanSkill: SkillItem = {
      name: skillForm.name.trim(),
      tag: skillForm.tag.trim() || 'Skill',
      ...(skillForm.proficiency ? { proficiency: skillForm.proficiency } : {}),
      ...(typeof skillForm.levelPercent === 'number' && !Number.isNaN(skillForm.levelPercent)
        ? { levelPercent: Math.max(0, Math.min(100, Math.round(skillForm.levelPercent))) }
        : {}),
    };

    const nextCategories = skills.map((cat) => {
      if (cat.id !== skillTargetCatId) return cat;
      const updatedSkills =
        editingSkillIndex === null
          ? [...cat.skills, cleanSkill]
          : cat.skills.map((s, i) => (i === editingSkillIndex ? cleanSkill : s));
      return { ...cat, skills: updatedSkills };
    });

    const ok = await persistCategories(
      nextCategories,
      editingSkillIndex === null
        ? `Added skill "${cleanSkill.name}".`
        : `Updated skill "${cleanSkill.name}".`,
    );
    if (ok) {
      setSkillTargetCatId(null);
      setEditingSkillIndex(null);
    }
  };

  const handleDeleteSkill = async (catId: string, idx: number, name: string) => {
    const nextCategories = skills.map((cat) =>
      cat.id === catId
        ? { ...cat, skills: cat.skills.filter((_, i) => i !== idx) }
        : cat,
    );
    await persistCategories(nextCategories, `Deleted skill "${name}".`);
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCatTitle.trim()) {
      onNotify('error', 'Category title is required.');
      return;
    }

    const id = newCatTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `cat-${Date.now()}`;

    const nextCategories: SkillCategory[] = [
      ...skills,
      {
        id,
        index: String(skills.length + 1).padStart(2, '0'),
        title: newCatTitle.trim(),
        subtitle: newCatSubtitle.trim() || 'Technical skills and tools.',
        accent: newCatAccent,
        skills: [],
      },
    ];

    const ok = await persistCategories(nextCategories, `Added category "${newCatTitle.trim()}".`);
    if (ok) {
      setShowNewCat(false);
      setNewCatTitle('');
      setNewCatSubtitle('');
    }
  };

  const handleDeleteCategory = async (catId: string, title: string) => {
    const nextCategories = skills
      .filter((c) => c.id !== catId)
      .map((c, idx) => ({ ...c, index: String(idx + 1).padStart(2, '0') }));
    await persistCategories(nextCategories, `Removed category "${title}".`);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Add, update, or delete skills and optionally set proficiency levels and percentages.
        </p>

        <button
          type="button"
          onClick={() => setShowNewCat((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Add Skill Category</span>
        </button>
      </div>

      {/* Add Category Form */}
      {showNewCat && (
        <form
          onSubmit={handleAddCategory}
          className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--accent-cyan)]/40"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              New Skill Category
            </h3>
            <button
              type="button"
              onClick={() => setShowNewCat(false)}
              className="w-8 h-8 rounded-lg glass-pill flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={newCatTitle}
              onChange={(e) => setNewCatTitle(e.target.value)}
              placeholder="Category title (e.g. Cloud & DevOps)"
              className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
            <input
              type="text"
              value={newCatSubtitle}
              onChange={(e) => setNewCatSubtitle(e.target.value)}
              placeholder="Short description"
              className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
            <select
              value={newCatAccent}
              onChange={(e) => setNewCatAccent(e.target.value as SkillCategory['accent'])}
              className="rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            >
              <option value="indigo">Indigo Accent</option>
              <option value="cyan">Cyan Accent</option>
              <option value="violet">Violet Accent</option>
              <option value="blue">Blue Accent</option>
              <option value="gradient">Gradient Accent</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Create Category</span>
          </button>
        </form>
      )}

      {/* Add / Edit Skill Form */}
      {skillTargetCatId && (
        <form
          onSubmit={handleSaveSkill}
          className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--accent-indigo)]/50"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {editingSkillIndex === null ? 'Add Skill' : `Edit Skill: ${skillForm.name}`}
            </h3>
            <button
              type="button"
              onClick={() => setSkillTargetCatId(null)}
              className="w-8 h-8 rounded-lg glass-pill flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Skill Name *
              </label>
              <input
                type="text"
                required
                value={skillForm.name}
                onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                placeholder="e.g. FastAPI"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Domain / Focus Tag
              </label>
              <input
                type="text"
                value={skillForm.tag}
                onChange={(e) => setSkillForm({ ...skillForm, tag: e.target.value })}
                placeholder="e.g. REST APIs"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Proficiency Level
              </label>
              <select
                value={skillForm.proficiency || ''}
                onChange={(e) =>
                  setSkillForm({
                    ...skillForm,
                    proficiency: (e.target.value || undefined) as SkillProficiency | undefined,
                  })
                }
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              >
                {PROFICIENCY_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Level % (0-100 optional)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={skillForm.levelPercent ?? ''}
                onChange={(e) =>
                  setSkillForm({
                    ...skillForm,
                    levelPercent: e.target.value === '' ? undefined : Number(e.target.value),
                  })
                }
                placeholder="Optional e.g. 85"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingSkillIndex === null ? 'Add Skill' : 'Update Skill'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSkillTargetCatId(null)}
              className="px-4 py-2 rounded-xl text-xs glass-pill text-[var(--text-secondary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {skills.map((cat) => (
          <article key={cat.id} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">{cat.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{cat.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAddSkill(cat.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium glass-pill text-[var(--accent-cyan)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Skill</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id, cat.title)}
                  aria-label={`Delete category ${cat.title}`}
                  className="p-1.5 rounded-lg glass-pill text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {cat.skills.length === 0 ? (
              <p className="font-mono text-xs text-[var(--text-muted)] py-2">
                No skills in this category yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {cat.skills.map((skill, idx) => (
                  <li
                    key={`${skill.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {skill.name}
                      </p>
                      <p className="font-mono text-[10.5px] text-[var(--text-muted)]">
                        {skill.tag}
                        {skill.proficiency ? ` · ${skill.proficiency}` : ''}
                        {typeof skill.levelPercent === 'number' ? ` (${skill.levelPercent}%)` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditSkill(cat.id, idx, skill)}
                        aria-label={`Edit ${skill.name}`}
                        className="p-1.5 rounded-lg glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(cat.id, idx, skill.name)}
                        aria-label={`Delete ${skill.name}`}
                        className="p-1.5 rounded-lg glass-pill text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
