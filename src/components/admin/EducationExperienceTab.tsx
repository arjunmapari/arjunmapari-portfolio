import { useState, type FormEvent } from 'react';
import { Briefcase, Edit3, GraduationCap, Loader2, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { type EducationEntry } from '@/data/education';
import { type ExperienceItem, type ExperienceType } from '@/data/experience';

interface EducationExperienceTabProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_EDU: EducationEntry = {
  id: '',
  degree: '',
  field: '',
  institution: '',
  location: '',
  status: 'Currently Pursuing',
  passingYear: '',
  scoreLabel: 'CGPA / Percentage',
  scoreValue: '',
  isEditablePlaceholder: false,
  highlights: [],
};

const EMPTY_EXP: ExperienceItem = {
  id: '',
  role: '',
  organization: '',
  type: 'Internship',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  highlights: [],
};

export function EducationExperienceTab({ onNotify }: EducationExperienceTabProps) {
  const { education, experiences, overrides, saveOverrides } = usePortfolio();
  const [saving, setSaving] = useState(false);

  // Education state
  const [editingEdu, setEditingEdu] = useState<EducationEntry | null>(null);
  const [isNewEdu, setIsNewEdu] = useState(false);
  const [eduHighlightsText, setEduHighlightsText] = useState('');

  // Experience state
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [isNewExp, setIsNewExp] = useState(false);
  const [expHighlightsText, setExpHighlightsText] = useState('');

  const openAddEdu = () => {
    setIsNewEdu(true);
    setEditingEdu({ ...EMPTY_EDU, id: `edu-${Date.now()}` });
    setEduHighlightsText('');
  };

  const openEditEdu = (entry: EducationEntry) => {
    setIsNewEdu(false);
    setEditingEdu({ ...entry });
    setEduHighlightsText(entry.highlights.join('\n'));
  };

  const saveEducation = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingEdu || !editingEdu.degree.trim() || !editingEdu.institution.trim()) {
      onNotify('error', 'Degree and institution are required.');
      return;
    }

    const finalEntry: EducationEntry = {
      ...editingEdu,
      degree: editingEdu.degree.trim(),
      field: editingEdu.field.trim(),
      institution: editingEdu.institution.trim(),
      location: editingEdu.location.trim(),
      passingYear: editingEdu.passingYear.trim(),
      scoreLabel: editingEdu.scoreLabel?.trim() || undefined,
      scoreValue: editingEdu.scoreValue?.trim() || undefined,
      highlights: eduHighlightsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const next = isNewEdu
      ? [finalEntry, ...education]
      : education.map((item) => (item.id === finalEntry.id ? finalEntry : item));

    setSaving(true);
    const res = await saveOverrides({ ...overrides, education: next });
    setSaving(false);
    if (res.ok) {
      setEditingEdu(null);
      onNotify('success', 'Education timeline updated.');
    } else {
      onNotify('error', res.message);
    }
  };

  const deleteEducation = async (id: string, label: string) => {
    setSaving(true);
    const next = education.filter((item) => item.id !== id);
    const res = await saveOverrides({ ...overrides, education: next });
    setSaving(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? `Removed "${label}".` : res.message);
  };

  const openAddExp = () => {
    setIsNewExp(true);
    setEditingExp({ ...EMPTY_EXP, id: `exp-${Date.now()}` });
    setExpHighlightsText('');
  };

  const openEditExp = (item: ExperienceItem) => {
    setIsNewExp(false);
    setEditingExp({ ...item });
    setExpHighlightsText(item.highlights.join('\n'));
  };

  const saveExperience = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingExp || !editingExp.role.trim() || !editingExp.organization.trim()) {
      onNotify('error', 'Role and organization are required.');
      return;
    }

    const finalItem: ExperienceItem = {
      ...editingExp,
      role: editingExp.role.trim(),
      organization: editingExp.organization.trim(),
      location: editingExp.location.trim(),
      startDate: editingExp.startDate.trim(),
      endDate: editingExp.current ? 'Present' : editingExp.endDate.trim(),
      description: editingExp.description.trim(),
      highlights: expHighlightsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const next = isNewExp
      ? [finalItem, ...experiences]
      : experiences.map((item) => (item.id === finalItem.id ? finalItem : item));

    setSaving(true);
    const res = await saveOverrides({ ...overrides, experiences: next });
    setSaving(false);
    if (res.ok) {
      setEditingExp(null);
      onNotify('success', 'Experience timeline updated.');
    } else {
      onNotify('error', res.message);
    }
  };

  const deleteExperience = async (id: string, label: string) => {
    setSaving(true);
    const next = experiences.filter((item) => item.id !== id);
    const res = await saveOverrides({ ...overrides, experiences: next });
    setSaving(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? `Removed "${label}".` : res.message);
  };

  return (
    <div className="space-y-8">
      {/* ── Education Management ───────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-[var(--accent-cyan)]" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Education Timeline
            </h2>
          </div>

          <button
            type="button"
            onClick={openAddEdu}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Education</span>
          </button>
        </div>

        {editingEdu && (
          <form
            onSubmit={saveEducation}
            className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--accent-cyan)]/40"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {isNewEdu ? 'Add Education Entry' : `Edit: ${editingEdu.degree}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
                className="w-8 h-8 rounded-lg glass-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={editingEdu.degree}
                onChange={(e) => setEditingEdu({ ...editingEdu, degree: e.target.value })}
                placeholder="Degree (e.g. B.Tech in Computer Engineering)"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={editingEdu.field}
                onChange={(e) => setEditingEdu({ ...editingEdu, field: e.target.value })}
                placeholder="Branch / Field"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                required
                value={editingEdu.institution}
                onChange={(e) => setEditingEdu({ ...editingEdu, institution: e.target.value })}
                placeholder="College / University Name"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={editingEdu.location}
                onChange={(e) => setEditingEdu({ ...editingEdu, location: e.target.value })}
                placeholder="Location"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <select
                value={editingEdu.status}
                onChange={(e) =>
                  setEditingEdu({
                    ...editingEdu,
                    status: e.target.value as EducationEntry['status'],
                  })
                }
                className="rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              >
                <option value="Completed">Completed</option>
                <option value="Currently Pursuing">Currently Pursuing</option>
              </select>
              <input
                type="text"
                value={editingEdu.passingYear}
                onChange={(e) => setEditingEdu({ ...editingEdu, passingYear: e.target.value })}
                placeholder="Passing / Expected Year"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={editingEdu.scoreLabel || ''}
                onChange={(e) => setEditingEdu({ ...editingEdu, scoreLabel: e.target.value })}
                placeholder="Score Label (e.g. Percentage or CGPA)"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={editingEdu.scoreValue || ''}
                onChange={(e) => setEditingEdu({ ...editingEdu, scoreValue: e.target.value })}
                placeholder="Score Value (e.g. 91.12%)"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>

            <textarea
              rows={3}
              value={eduHighlightsText}
              onChange={(e) => setEduHighlightsText(e.target.value)}
              placeholder="Highlights (one per line)"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingEdu.isEditablePlaceholder)}
                onChange={(e) =>
                  setEditingEdu({ ...editingEdu, isEditablePlaceholder: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-500"
              />
              <span>Show as dashed placeholder card</span>
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Education</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
                className="px-4 py-2 rounded-xl text-xs glass-pill text-[var(--text-secondary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {education.map((entry) => (
            <article key={entry.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase text-[var(--accent-cyan)]">
                    {entry.status} · {entry.passingYear}
                  </span>
                  {entry.scoreValue && (
                    <span className="font-mono text-xs text-[var(--text-primary)]">
                      {entry.scoreValue}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{entry.degree}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{entry.institution}</p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)] justify-end">
                <button
                  type="button"
                  onClick={() => openEditEdu(entry)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs glass-pill text-[var(--text-primary)] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteEducation(entry.id, entry.degree)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs glass-pill text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Experience Management ──────────────────────────────────────── */}
      <section className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Briefcase className="w-5 h-5 text-[var(--accent-indigo)]" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Experience & Internships
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Empty by default — only appears on your public site when you add real roles here.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddExp}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Experience</span>
          </button>
        </div>

        {editingExp && (
          <form
            onSubmit={saveExperience}
            className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--accent-indigo)]/40"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {isNewExp ? 'Add Experience Entry' : `Edit: ${editingExp.role}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingExp(null)}
                className="w-8 h-8 rounded-lg glass-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={editingExp.role}
                onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                placeholder="Role / Position (e.g. Software Engineering Intern)"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                required
                value={editingExp.organization}
                onChange={(e) => setEditingExp({ ...editingExp, organization: e.target.value })}
                placeholder="Company / Organization"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <select
                value={editingExp.type}
                onChange={(e) =>
                  setEditingExp({ ...editingExp, type: e.target.value as ExperienceType })
                }
                className="rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              >
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Project Role">Project Role</option>
                <option value="Volunteer">Volunteer</option>
              </select>
              <input
                type="text"
                value={editingExp.location}
                onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                placeholder="Location / Remote"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={editingExp.startDate}
                onChange={(e) => setEditingExp({ ...editingExp, startDate: e.target.value })}
                placeholder="Start Date (e.g. Jan 2027)"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                disabled={Boolean(editingExp.current)}
                value={editingExp.current ? 'Present' : editingExp.endDate}
                onChange={(e) => setEditingExp({ ...editingExp, endDate: e.target.value })}
                placeholder="End Date (e.g. Jun 2027)"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] disabled:opacity-50"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingExp.current)}
                onChange={(e) => setEditingExp({ ...editingExp, current: e.target.checked })}
                className="w-4 h-4 accent-indigo-500"
              />
              <span>Currently working in this role</span>
            </label>

            <textarea
              rows={2}
              value={editingExp.description}
              onChange={(e) => setEditingExp({ ...editingExp, description: e.target.value })}
              placeholder="Role summary"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />

            <textarea
              rows={3}
              value={expHighlightsText}
              onChange={(e) => setExpHighlightsText(e.target.value)}
              placeholder="Key contributions (one per line)"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold btn-primary-gradient cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Experience</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingExp(null)}
                className="px-4 py-2 rounded-xl text-xs glass-pill text-[var(--text-secondary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {experiences.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-center text-sm text-[var(--text-muted)] border border-dashed border-[var(--border-strong)]">
            No experience entries added yet. Click &ldquo;Add Experience&rdquo; when you have an internship or role to showcase.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiences.map((exp) => (
              <article key={exp.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="font-mono text-[10.5px] uppercase text-[var(--accent-indigo)]">
                    {exp.type} · {exp.startDate} — {exp.current ? 'Present' : exp.endDate}
                  </span>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{exp.role}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{exp.organization}</p>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)] justify-end">
                  <button
                    type="button"
                    onClick={() => openEditExp(exp)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs glass-pill text-[var(--text-primary)] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteExperience(exp.id, exp.role)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs glass-pill text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
