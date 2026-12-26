import { useEffect, useMemo, useState } from 'react';
import {
  PRIORITY_FEATURED_ORDER,
  verifiedProjects,
  type ProjectCategory,
  type ProjectItem,
} from '@/data/projects';

interface RawGitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  languages_url: string;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  size: number;
  topics?: string[];
  default_branch?: string;
  updated_at: string;
  pushed_at: string;
}

export type SyncStatus = 'loading' | 'synced' | 'fallback';

interface UseGitHubProjectsResult {
  projects: ProjectItem[];
  syncStatus: SyncStatus;
  syncNote: string | null;
}

const README_TECH_KEYWORDS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bnext\.?js\b/i, label: 'Next.js' },
  { pattern: /\breact\s*native\b/i, label: 'React Native' },
  { pattern: /\breact(?:\.js)?\b/i, label: 'React' },
  { pattern: /\btypescript\b/i, label: 'TypeScript' },
  { pattern: /\bjavascript\b/i, label: 'JavaScript' },
  { pattern: /\bpython\b/i, label: 'Python' },
  { pattern: /\bjava\b(?!script)/i, label: 'Java' },
  { pattern: /\bkotlin\b/i, label: 'Kotlin' },
  { pattern: /\btailwind\s*css\b/i, label: 'Tailwind CSS' },
  { pattern: /\bfastapi\b/i, label: 'FastAPI' },
  { pattern: /\bflask\b/i, label: 'Flask' },
  { pattern: /\bnode\.?js\b/i, label: 'Node.js' },
  { pattern: /\bexpress\b/i, label: 'Express' },
  { pattern: /\blanggraph\b/i, label: 'LangGraph' },
  { pattern: /\blangchain\b/i, label: 'LangChain' },
  { pattern: /\bpytorch\b/i, label: 'PyTorch' },
  { pattern: /\btensorflow\b/i, label: 'TensorFlow' },
  { pattern: /\bpostgresql\b|\bpostgres\b/i, label: 'PostgreSQL' },
  { pattern: /\bneon\b/i, label: 'Neon' },
  { pattern: /\bmysql\b/i, label: 'MySQL' },
  { pattern: /\bmongodb\b/i, label: 'MongoDB' },
  { pattern: /\bfirebase\b/i, label: 'Firebase' },
  { pattern: /\bsqlite\b/i, label: 'SQLite' },
  { pattern: /\bdocker\b/i, label: 'Docker' },
  { pattern: /\bkubernetes\b/i, label: 'Kubernetes' },
  { pattern: /\bvite\b/i, label: 'Vite' },
  { pattern: /\bservlets?\b/i, label: 'Servlets' },
  { pattern: /\bjdbc\b/i, label: 'JDBC' },
];

function normalizeLiveUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return undefined;
}

function formatRepoTitle(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferCategoryFromMetadata(
  repo: RawGitHubRepo,
  techs: string[],
  readmeText: string | null,
): Exclude<ProjectCategory, 'all'> {
  const combined = `${repo.name} ${repo.description ?? ''} ${techs.join(' ')} ${readmeText ?? ''}`.toLowerCase();
  if (
    /\b(android|react native|kotlin|apk|mobile)\b/.test(combined) ||
    repo.language === 'Kotlin'
  ) {
    return 'android';
  }
  if (
    /\b(ai|ml|machine learning|llm|langgraph|langchain|multi-agent|tensorflow|pytorch|generative)\b/.test(
      combined,
    )
  ) {
    return 'ai-ml';
  }
  if (
    /\b(react|next\.js|vite|html|css|tailwind|vercel|netlify|portal|web)\b/.test(combined) &&
    repo.language !== 'Java' &&
    repo.language !== 'Python'
  ) {
    return 'web';
  }
  if (
    repo.language === 'Java' ||
    repo.language === 'Python' ||
    /\b(fastapi|flask|servlets|jdbc|postgresql|mysql|backend|api)\b/.test(combined)
  ) {
    return 'backend';
  }
  return 'web';
}

const CATEGORY_LABELS: Record<Exclude<ProjectCategory, 'all'>, string> = {
  web: 'Web Development',
  android: 'Android',
  'ai-ml': 'AI/ML',
  backend: 'Backend',
};

function extractSummaryFromReadme(readme: string | null): string | null {
  if (!readme) return null;
  const lines = readme
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 25 &&
        !line.startsWith('#') &&
        !line.startsWith('!') &&
        !line.startsWith('<') &&
        !line.startsWith('```') &&
        !line.startsWith('|') &&
        !line.startsWith('---'),
    );
  if (lines.length === 0) return null;
  return lines[0].replace(/[*_`[\]]/g, '').slice(0, 220);
}

function extractTechsFromMetadata(
  repo: RawGitHubRepo,
  languagesMap: Record<string, number>,
  readme: string | null,
): string[] {
  const found = new Set<string>();
  for (const lang of Object.keys(languagesMap)) {
    if (lang.trim()) found.add(lang.trim());
  }
  if (repo.language) found.add(repo.language);
  if (Array.isArray(repo.topics)) {
    for (const topic of repo.topics) {
      if (topic.trim()) found.add(topic.trim());
    }
  }
  if (readme) {
    for (const item of README_TECH_KEYWORDS) {
      if (item.pattern.test(readme)) {
        found.add(item.label);
      }
    }
  }
  return Array.from(found).slice(0, 7);
}

async function fetchRepoReadme(
  username: string,
  repoName: string,
  defaultBranch: string,
  signal: AbortSignal,
): Promise<string | null> {
  const branches = Array.from(new Set([defaultBranch || 'main', 'main', 'master']));
  for (const branch of branches) {
    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(
          repoName,
        )}/${encodeURIComponent(branch)}/README.md`,
        { signal },
      );
      if (res.ok) {
        return await res.text();
      }
    } catch {
      if (signal.aborted) return null;
    }
  }
  return null;
}

function sortProjects(items: ProjectItem[]): ProjectItem[] {
  const priorityMap = new Map<string, number>(
    PRIORITY_FEATURED_ORDER.map((name, idx) => [name.toLowerCase(), idx]),
  );

  return [...items].sort((a, b) => {
    const aKey = a.repoName.toLowerCase();
    const bKey = b.repoName.toLowerCase();
    const aPriority = priorityMap.get(aKey);
    const bPriority = priorityMap.get(bKey);

    if (aPriority !== undefined && bPriority !== undefined) {
      return aPriority - bPriority;
    }
    if (aPriority !== undefined) return -1;
    if (bPriority !== undefined) return 1;

    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if ((b.stars ?? 0) !== (a.stars ?? 0)) return (b.stars ?? 0) - (a.stars ?? 0);
    return (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '');
  });
}

/**
 * Syncs public repositories from GitHub REST API without tokens, filters out
 * forks/archived/empty repositories, merges live metadata (stars, topics, URLs)
 * with verified README-extracted project details, and discovers new repos automatically.
 */
export function useGitHubProjects(
  username: string,
  baseProjects: ProjectItem[] = verifiedProjects,
): UseGitHubProjectsResult {
  const sortedBase = useMemo(() => sortProjects(baseProjects), [baseProjects]);
  const [projects, setProjects] = useState<ProjectItem[]>(sortedBase);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading');
  const [syncNote, setSyncNote] = useState<string | null>(null);

  useEffect(() => {
    setProjects(sortedBase);
  }, [sortedBase]);

  useEffect(() => {
    const controller = new AbortController();

    async function syncRepositories() {
      setSyncStatus('loading');
      setSyncNote(null);

      try {
        const res = await fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          },
        );

        if (!res.ok) {
          throw new Error(`GitHub API responded with HTTP ${res.status}`);
        }

        const rawRepos = (await res.json()) as RawGitHubRepo[];
        if (controller.signal.aborted) return;

        // Exclude forks, archived repositories, empty repositories, and the profile README repo
        const validRepos = rawRepos.filter(
          (repo) =>
            !repo.fork &&
            !repo.archived &&
            repo.size > 0 &&
            repo.name.toLowerCase() !== username.toLowerCase(),
        );

        const knownByName = new Map(
          baseProjects.map((item) => [item.repoName.toLowerCase(), item]),
        );

        const merged: ProjectItem[] = [];
        const matchedKeys = new Set<string>();
        const unknownRepos: RawGitHubRepo[] = [];

        for (const repo of validRepos) {
          const key = repo.name.toLowerCase();
          const existing = knownByName.get(key);
          if (existing) {
            matchedKeys.add(key);
            merged.push({
              ...existing,
              githubUrl: repo.html_url || existing.githubUrl,
              liveUrl: normalizeLiveUrl(repo.homepage) ?? existing.liveUrl,
              stars: repo.stargazers_count,
              primaryLanguage: repo.language ?? existing.primaryLanguage,
              topics: repo.topics && repo.topics.length > 0 ? repo.topics : existing.topics,
              updatedAt: repo.pushed_at || repo.updated_at || existing.updatedAt,
            });
          } else {
            unknownRepos.push(repo);
          }
        }

        // Preserve any custom/non-GitHub projects added via Admin
        for (const item of baseProjects) {
          const key = item.repoName.toLowerCase();
          if (!matchedKeys.has(key) && !item.githubUrl.includes(`github.com/${username}/`)) {
            merged.push(item);
          }
        }

        // Automatically inspect README & languages for newly discovered public repositories
        const discoveredItems = await Promise.all(
          unknownRepos.slice(0, 6).map(async (repo): Promise<ProjectItem | null> => {
            const [readme, langs] = await Promise.all([
              fetchRepoReadme(username, repo.name, repo.default_branch ?? 'main', controller.signal),
              fetch(repo.languages_url, {
                signal: controller.signal,
                headers: { Accept: 'application/vnd.github+json' },
              })
                .then((r) => (r.ok ? (r.json() as Promise<Record<string, number>>) : {}))
                .catch(() => ({})),
            ]);

            if (controller.signal.aborted) return null;

            const techStack = extractTechsFromMetadata(repo, langs, readme);
            const description =
              repo.description?.trim() ||
              extractSummaryFromReadme(readme) ||
              null;

            // Skip repositories without any meaningful description or code signals
            if (!description && techStack.length === 0) return null;

            const category = inferCategoryFromMetadata(repo, techStack, readme);
            const liveUrl = normalizeLiveUrl(repo.homepage);

            return {
              id: repo.name.toLowerCase(),
              repoName: repo.name,
              title: formatRepoTitle(repo.name),
              category,
              categoryLabel: CATEGORY_LABELS[category],
              shortDescription:
                description || `Public ${repo.language ?? 'software'} repository hosted on GitHub.`,
              longDescription:
                description || `Public ${repo.language ?? 'software'} repository hosted on GitHub.`,
              highlights: [
                repo.language ? `Primary language: ${repo.language}` : 'Public GitHub repository',
                `Hosted openly at github.com/${username}/${repo.name}`,
              ],
              techStack: techStack.length > 0 ? techStack : ['GitHub'],
              image: `https://opengraph.githubassets.com/1/${encodeURIComponent(
                username,
              )}/${encodeURIComponent(repo.name)}`,
              imageAlt: `Repository social preview for ${repo.name}`,
              previewLabel: 'GitHub Repository',
              githubUrl: repo.html_url,
              liveUrl,
              featured: false,
              stars: repo.stargazers_count,
              primaryLanguage: repo.language ?? undefined,
              topics: repo.topics ?? [],
              updatedAt: repo.pushed_at || repo.updated_at,
            };
          }),
        );

        if (controller.signal.aborted) return;

        for (const item of discoveredItems) {
          if (item) merged.push(item);
        }

        if (merged.length > 0) {
          setProjects(sortProjects(merged));
          setSyncStatus('synced');
          setSyncNote(`Synced ${merged.length} public repositories from GitHub`);
        } else {
          setProjects(sortedBase);
          setSyncStatus('fallback');
          setSyncNote('No eligible public repositories returned; displaying saved project catalog.');
        }
      } catch {
        if (controller.signal.aborted) return;
        setProjects(sortedBase);
        setSyncStatus('fallback');
        setSyncNote('Showing saved catalog (live GitHub API rate-limited or offline).');
      }
    }

    syncRepositories();
    return () => controller.abort();
  }, [username, baseProjects, sortedBase]);

  return { projects, syncStatus, syncNote };
}
