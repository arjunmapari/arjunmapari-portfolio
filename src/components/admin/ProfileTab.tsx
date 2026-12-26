import { useState, type FormEvent } from 'react';
import { Loader2, Save } from 'lucide-react';
import { MediaUploadField } from '@/components/admin/MediaUploadField';
import { usePortfolio, type AboutPillarItem } from '@/context/PortfolioContext';

interface ProfileTabProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function ProfileTab({ onNotify }: ProfileTabProps) {
  const { site, overrides, saveOverrides } = usePortfolio();

  const [name, setName] = useState(site.name);
  const [displayLogo, setDisplayLogo] = useState(site.displayLogo);
  const [title, setTitle] = useState(site.title);
  const [tagline, setTagline] = useState(site.tagline);
  const [availabilityBadge, setAvailabilityBadge] = useState(site.availabilityBadge);
  const [shortBio, setShortBio] = useState(site.shortBio);
  const [location, setLocation] = useState(site.location);
  const [email, setEmail] = useState(site.email);
  const [githubUsername, setGithubUsername] = useState(site.githubUsername);
  const [githubUrl, setGithubUrl] = useState(site.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(site.linkedinUrl);
  const [profileImage, setProfileImage] = useState(site.profileImage);
  const [coverImage, setCoverImage] = useState(site.coverImage);
  const [resumeUrl, setResumeUrl] = useState(site.resumeUrl);
  const [resumeFileName, setResumeFileName] = useState(site.resumeFileName);
  const [interestsText, setInterestsText] = useState(site.rotatingInterests.join('\n'));
  const [aboutText, setAboutText] = useState(site.aboutParagraphs.join('\n\n'));
  const [pillars, setPillars] = useState<AboutPillarItem[]>(() =>
    site.aboutPillars.map((p) => ({ ...p })),
  );
  const [saving, setSaving] = useState(false);

  const handlePillarChange = (index: number, field: 'title' | 'description', value: string) => {
    setPillars((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !title.trim()) {
      onNotify('error', 'Name and professional title cannot be empty.');
      return;
    }

    const rotatingInterests = interestsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const aboutParagraphs = aboutText
      .split(/\r?\n\s*\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    const res = await saveOverrides({
      ...overrides,
      site: {
        ...overrides.site,
        name: name.trim(),
        displayLogo: displayLogo.trim() || name.trim().toUpperCase(),
        title: title.trim(),
        tagline: tagline.trim(),
        availabilityBadge: availabilityBadge.trim(),
        shortBio: shortBio.trim(),
        location: location.trim(),
        email: email.trim(),
        githubUsername: githubUsername.trim(),
        githubUrl: githubUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        profileImage: profileImage.trim(),
        coverImage: coverImage.trim(),
        resumeUrl: resumeUrl.trim() || '/resume/Arjun-Mapari-Resume.pdf',
        resumeFileName: resumeFileName.trim() || 'Arjun-Mapari-Resume.pdf',
        rotatingInterests,
        aboutParagraphs,
        aboutPillars: pillars,
      },
    });
    setSaving(false);
    onNotify(res.ok ? 'success' : 'error', res.ok ? 'Profile & content updated live.' : res.message);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Media Uploads Section */}
      <div className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Media & Documents
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <MediaUploadField
            label="Profile Photo"
            target="profile"
            accept="image/png,image/jpeg,image/webp"
            value={profileImage}
            onChange={setProfileImage}
            hint="Square headshot recommended"
            previewShape="circle"
          />

          <MediaUploadField
            label="Hero Card Cover Image (optional)"
            target="cover"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            value={coverImage}
            onChange={setCoverImage}
            hint="Displayed subtly behind portrait"
            previewShape="wide"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <MediaUploadField
            label="Resume PDF"
            target="resume"
            accept="application/pdf"
            value={resumeUrl}
            onChange={setResumeUrl}
            hint="PDF up to 10 MB"
            previewShape="document"
          />

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Downloaded Resume Filename
            </label>
            <input
              type="text"
              value={resumeFileName}
              onChange={(e) => setResumeFileName(e.target.value)}
              placeholder="Arjun-Mapari-Resume.pdf"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Personal Information & Hero Text */}
      <div className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Personal Information & Hero
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Navbar Brand Logo Text
            </label>
            <input
              type="text"
              value={displayLogo}
              onChange={(e) => setDisplayLogo(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Professional Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Hero Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Availability Badge
            </label>
            <input
              type="text"
              value={availabilityBadge}
              onChange={(e) => setAvailabilityBadge(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Rotating Hero Focus Lines (one per line)
            </label>
            <textarea
              rows={4}
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Short Bio Summary
            </label>
            <textarea
              rows={4}
              value={shortBio}
              onChange={(e) => setShortBio(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Contact & Social Links */}
      <div className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Contact & Social Links
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Contact Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              GitHub Username
            </label>
            <input
              type="text"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              GitHub URL
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* About Section Narrative & Pillars */}
      <div className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          About Me Content & Pillars
        </h2>

        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            About Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={6}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-500/[0.06] dark:bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((pillar, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-4 bg-slate-500/[0.05] dark:bg-white/[0.025] border border-[var(--border-subtle)] space-y-2.5"
            >
              <input
                type="text"
                value={pillar.title}
                onChange={(e) => handlePillarChange(idx, 'title', e.target.value)}
                placeholder="Pillar title"
                className="w-full rounded-lg px-3 py-2 text-sm font-medium bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
              <textarea
                rows={2}
                value={pillar.description}
                onChange={(e) => handlePillarChange(idx, 'description', e.target.value)}
                placeholder="Pillar description"
                className="w-full rounded-lg px-3 py-2 text-xs bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] text-[var(--text-secondary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold btn-primary-gradient disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Profile & Content</span>
        </button>
      </div>
    </form>
  );
}
