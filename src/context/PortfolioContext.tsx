import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import rawOverrides from '@/data/portfolioOverrides.json';
import rawMetrics from '@/data/portfolioMetrics.json';
import { achievements as defaultAchievements, type AchievementItem } from '@/data/achievements';
import { educationEntries as defaultEducation, type EducationEntry } from '@/data/education';
import {
  defaultExperienceEntries,
  type ExperienceItem,
} from '@/data/experience';
import { verifiedProjects as defaultProjects, type ProjectItem } from '@/data/projects';
import { siteConfig as defaultSiteConfig } from '@/data/siteConfig';
import { skillCategories as defaultSkills, type SkillCategory } from '@/data/skills';

const DRAFT_STORAGE_KEY = 'arjun-portfolio-admin-draft-v1';

export interface AboutPillarItem {
  title: string;
  description: string;
  icon: 'compass' | 'sparkles' | 'layers' | 'trending';
}

export interface SiteOverrides {
  name?: string;
  displayLogo?: string;
  title?: string;
  tagline?: string;
  shortBio?: string;
  location?: string;
  availabilityBadge?: string;
  profileImage?: string;
  profileImageAlt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  email?: string;
  githubUsername?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  rotatingInterests?: string[];
  aboutParagraphs?: string[];
  aboutPillars?: AboutPillarItem[];
}

export interface PortfolioOverrides {
  site?: SiteOverrides;
  projects?: ProjectItem[];
  achievements?: AchievementItem[];
  education?: EducationEntry[];
  experiences?: ExperienceItem[];
  skills?: SkillCategory[];
}

export interface ResolvedSiteConfig {
  name: string;
  displayLogo: string;
  monogram: string;
  title: string;
  tagline: string;
  shortBio: string;
  location: string;
  availabilityBadge: string;
  profileImage: string;
  profileImageAlt: string;
  coverImage: string;
  coverImageAlt: string;
  resumeUrl: string;
  resumeFileName: string;
  email: string;
  contactEndpoint: string;
  githubUsername: string;
  githubUrl: string;
  linkedinUrl: string;
  rotatingInterests: readonly string[];
  aboutParagraphs: readonly string[];
  aboutPillars: readonly AboutPillarItem[];
  navLinks: typeof defaultSiteConfig.navLinks;
}

export type PersistenceMode = 'local-disk' | 'postgres' | 'browser-draft';

interface SaveResult {
  ok: boolean;
  mode: PersistenceMode;
  message: string;
}

interface UploadResult {
  ok: boolean;
  url?: string;
  error?: string;
}

interface PortfolioContextValue {
  site: ResolvedSiteConfig;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  education: EducationEntry[];
  experiences: ExperienceItem[];
  skills: SkillCategory[];
  overrides: PortfolioOverrides;
  persistenceMode: PersistenceMode;
  profileViews: number | null;
  recordProfileView: () => Promise<void>;
  saveOverrides: (next: PortfolioOverrides) => Promise<SaveResult>;
  uploadMedia: (
    file: File,
    target: 'profile' | 'cover' | 'project' | 'certificate' | 'resume',
  ) => Promise<UploadResult>;
  deleteMedia: (url: string) => Promise<void>;
  resetOverrides: () => Promise<SaveResult>;
  refreshRemoteState: () => Promise<void>;
  hasBrowserDraft: boolean;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function sanitizeOverrides(input: unknown): PortfolioOverrides {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const obj = input as Record<string, unknown>;
  const out: PortfolioOverrides = {};

  if (obj.site && typeof obj.site === 'object' && !Array.isArray(obj.site)) {
    out.site = obj.site as SiteOverrides;
  }
  if (Array.isArray(obj.projects)) {
    out.projects = obj.projects as ProjectItem[];
  }
  if (Array.isArray(obj.achievements)) {
    out.achievements = obj.achievements as AchievementItem[];
  }
  if (Array.isArray(obj.education)) {
    out.education = obj.education as EducationEntry[];
  }
  if (Array.isArray(obj.experiences)) {
    out.experiences = obj.experiences as ExperienceItem[];
  }
  if (Array.isArray(obj.skills)) {
    out.skills = obj.skills as SkillCategory[];
  }
  return out;
}

function readBrowserDraft(): PortfolioOverrides | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeOverrides(JSON.parse(raw));
  } catch {
    return null;
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read selected file.'));
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const fileOverrides = useMemo(() => sanitizeOverrides(rawOverrides), []);
  const initialViews =
    typeof (rawMetrics as { views?: unknown }).views === 'number'
      ? (rawMetrics as { views: number }).views
      : null;

  const [browserDraft, setBrowserDraft] = useState<PortfolioOverrides | null>(() =>
    import.meta.env.DEV ? null : readBrowserDraft(),
  );
  const [remoteOverrides, setRemoteOverrides] = useState<PortfolioOverrides>(fileOverrides);
  const [persistenceMode, setPersistenceMode] = useState<PersistenceMode>(
    import.meta.env.DEV ? 'local-disk' : 'browser-draft',
  );
  const [profileViews, setProfileViews] = useState<number | null>(initialViews);

  // Sync with Vite HMR updates to portfolioOverrides.json during local dev
  useEffect(() => {
    setRemoteOverrides(fileOverrides);
  }, [fileOverrides]);

  const refreshRemoteState = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        dbMode?: 'local-disk' | 'postgres' | 'static';
        overrides?: unknown;
        views?: number | null;
      };

      if (data.dbMode === 'local-disk') {
        setPersistenceMode('local-disk');
        if (data.overrides) {
          setRemoteOverrides(sanitizeOverrides(data.overrides));
        }
      } else if (data.dbMode === 'postgres') {
        setPersistenceMode('postgres');
        if (data.overrides) {
          setRemoteOverrides(sanitizeOverrides(data.overrides));
        }
      } else {
        setPersistenceMode('browser-draft');
      }

      if (typeof data.views === 'number') {
        setProfileViews(data.views);
      }
    } catch {
      // Keep bundled overrides when backend endpoint is unreachable
    }
  }, []);

  useEffect(() => {
    refreshRemoteState();
  }, [refreshRemoteState]);

  const recordProfileView = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const sessionFlag = 'arjun-portfolio-view-counted';
    try {
      if (window.sessionStorage.getItem(sessionFlag) === '1') return;
      window.sessionStorage.setItem(sessionFlag, '1');
    } catch {
      // Continue if sessionStorage is restricted
    }

    try {
      const res = await fetch('/api/portfolio?action=view', { method: 'POST' });
      if (!res.ok) return;
      const data = (await res.json()) as { views?: number | null };
      if (typeof data.views === 'number') {
        setProfileViews(data.views);
      }
    } catch {
      // Non-critical analytics failure
    }
  }, []);

  const activeOverrides = useMemo<PortfolioOverrides>(() => {
    if (persistenceMode === 'browser-draft' && browserDraft) {
      return {
        ...remoteOverrides,
        ...browserDraft,
        site: {
          ...remoteOverrides.site,
          ...browserDraft.site,
        },
      };
    }
    return remoteOverrides;
  }, [remoteOverrides, browserDraft, persistenceMode]);

  const resolvedSite = useMemo<ResolvedSiteConfig>(() => {
    const s = activeOverrides.site;
    return {
      ...defaultSiteConfig,
      coverImage: '',
      coverImageAlt: 'Portfolio cover backdrop',
      ...s,
      rotatingInterests:
        s?.rotatingInterests && s.rotatingInterests.length > 0
          ? s.rotatingInterests
          : defaultSiteConfig.rotatingInterests,
      aboutParagraphs:
        s?.aboutParagraphs && s.aboutParagraphs.length > 0
          ? s.aboutParagraphs
          : defaultSiteConfig.aboutParagraphs,
      aboutPillars:
        s?.aboutPillars && s.aboutPillars.length > 0
          ? s.aboutPillars
          : defaultSiteConfig.aboutPillars,
    };
  }, [activeOverrides.site]);

  const resolvedProjects = activeOverrides.projects ?? defaultProjects;
  const resolvedAchievements = activeOverrides.achievements ?? defaultAchievements;
  const resolvedEducation = activeOverrides.education ?? defaultEducation;
  const resolvedExperiences = activeOverrides.experiences ?? defaultExperienceEntries;
  const resolvedSkills = activeOverrides.skills ?? defaultSkills;

  const saveOverrides = useCallback(
    async (next: PortfolioOverrides): Promise<SaveResult> => {
      const cleaned = sanitizeOverrides(next);

      if (persistenceMode === 'local-disk' || persistenceMode === 'postgres') {
        try {
          const res = await fetch('/api/portfolio', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleaned),
          });
          const data = (await res.json().catch(() => null)) as
            | { ok?: boolean; message?: string; error?: string; dbMode?: string }
            | null;

          if (!res.ok) {
            return {
              ok: false,
              mode: persistenceMode,
              message: data?.error || `Save failed (HTTP ${res.status}).`,
            };
          }

          setRemoteOverrides(cleaned);
          return {
            ok: true,
            mode: persistenceMode,
            message:
              data?.message ||
              (persistenceMode === 'postgres'
                ? 'Saved persistently to Neon PostgreSQL.'
                : 'Saved directly to src/data/portfolioOverrides.json.'),
          };
        } catch {
          return {
            ok: false,
            mode: persistenceMode,
            message: 'Unable to reach backend persistence API.',
          };
        }
      }

      try {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(cleaned));
        setBrowserDraft(cleaned);
        return {
          ok: true,
          mode: 'browser-draft',
          message:
            'Saved to browser preview storage. Connect DATABASE_URL for remote database sync or export JSON to commit.',
        };
      } catch {
        return {
          ok: false,
          mode: 'browser-draft',
          message: 'Browser storage quota exceeded; try smaller images or export JSON.',
        };
      }
    },
    [persistenceMode],
  );

  const uploadMedia = useCallback(
    async (
      file: File,
      target: 'profile' | 'cover' | 'project' | 'certificate' | 'resume',
    ): Promise<UploadResult> => {
      try {
        const dataUrl = await readFileAsDataUrl(file);

        if (persistenceMode === 'local-disk' || persistenceMode === 'postgres') {
          const res = await fetch('/api/portfolio?action=upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              dataUrl,
              target,
            }),
          });
          const payload = (await res.json().catch(() => null)) as
            | { ok?: boolean; url?: string; error?: string }
            | null;
          if (!res.ok || !payload?.url) {
            return {
              ok: false,
              error: payload?.error || `Upload failed (HTTP ${res.status}).`,
            };
          }
          return { ok: true, url: payload.url };
        }

        if (target === 'resume') {
          return {
            ok: false,
            error:
              'PDF upload requires local `pnpm dev` or a connected Postgres database (`DATABASE_URL`).',
          };
        }
        if (file.size > 1.2 * 1024 * 1024) {
          return {
            ok: false,
            error:
              'File exceeds 1.2 MB browser preview limit. Paste an image URL, run locally (`pnpm dev`), or attach `DATABASE_URL`.',
          };
        }
        return { ok: true, url: dataUrl };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to upload file.',
        };
      }
    },
    [persistenceMode],
  );

  const deleteMedia = useCallback(
    async (url: string) => {
      if (!url) return;
      try {
        if (url.startsWith('/uploads/')) {
          await fetch(`/api/portfolio?mediaPath=${encodeURIComponent(url)}`, {
            method: 'DELETE',
          });
        } else if (url.includes('/api/portfolio?media=')) {
          const mediaParam = new URL(url, window.location.origin).searchParams.get('media');
          if (mediaParam) {
            await fetch(`/api/portfolio?media=${encodeURIComponent(mediaParam)}`, {
              method: 'DELETE',
            });
          }
        }
      } catch {
        // Non-blocking cleanup
      }
    },
    [],
  );

  const resetOverrides = useCallback(async (): Promise<SaveResult> => {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore storage error
    }
    setBrowserDraft(null);
    return saveOverrides({});
  }, [saveOverrides]);

  const value: PortfolioContextValue = {
    site: resolvedSite,
    projects: resolvedProjects,
    achievements: resolvedAchievements,
    education: resolvedEducation,
    experiences: resolvedExperiences,
    skills: resolvedSkills,
    overrides: activeOverrides,
    persistenceMode,
    profileViews,
    recordProfileView,
    saveOverrides,
    uploadMedia,
    deleteMedia,
    resetOverrides,
    refreshRemoteState,
    hasBrowserDraft: Boolean(browserDraft),
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider.');
  }
  return ctx;
}
