import { useEffect, useState } from 'react';

export interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  location: string | null;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
  archived: boolean;
  size: number;
  topics?: string[];
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface GitHubState {
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  contributions: ContributionDay[];
  totalContributions: number | null;
  loading: boolean;
  profileError: string | null;
  contribError: string | null;
}

/**
 * Fetches live public GitHub profile, repositories, and contribution calendar.
 * Never fabricates fallback counts, stars, or heatmap activity.
 */
export function useGitHubData(username: string): GitHubState {
  const [state, setState] = useState<GitHubState>({
    profile: null,
    repos: [],
    contributions: [],
    totalContributions: null,
    loading: true,
    profileError: null,
    contribError: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setState((prev) => ({ ...prev, loading: true, profileError: null, contribError: null }));

      const [profileRes, reposRes, contribRes] = await Promise.allSettled([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8&type=owner`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          },
        ),
        fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
          { signal: controller.signal },
        ),
      ]);

      if (controller.signal.aborted) return;

      let profile: GitHubProfile | null = null;
      let repos: GitHubRepo[] = [];
      let profileError: string | null = null;
      let contributions: ContributionDay[] = [];
      let totalContributions: number | null = null;
      let contribError: string | null = null;

      if (profileRes.status === 'fulfilled' && profileRes.value.ok) {
        profile = (await profileRes.value.json()) as GitHubProfile;
      } else if (profileRes.status === 'fulfilled' && profileRes.value.status === 404) {
        profileError = 'GitHub profile could not be retrieved right now (HTTP 404). Visit GitHub directly below.';
      } else if (profileRes.status === 'fulfilled' && profileRes.value.status === 403) {
        profileError = 'GitHub API rate limit reached. Open the GitHub profile directly to browse live stats.';
      } else {
        profileError = 'Unable to connect to the GitHub API right now.';
      }

      if (reposRes.status === 'fulfilled' && reposRes.value.ok) {
        const rawRepos = (await reposRes.value.json()) as GitHubRepo[];
        repos = rawRepos
          .filter(
            (r) =>
              !r.fork &&
              !r.archived &&
              r.size > 0 &&
              r.name.toLowerCase() !== username.toLowerCase(),
          )
          .slice(0, 6);
      }

      if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
        const payload = (await contribRes.value.json()) as {
          total?: { lastYear?: number };
          contributions?: ContributionDay[];
        };
        if (Array.isArray(payload.contributions) && payload.contributions.length > 0) {
          contributions = payload.contributions;
          totalContributions =
            typeof payload.total?.lastYear === 'number'
              ? payload.total.lastYear
              : payload.contributions.reduce((sum, day) => sum + day.count, 0);
        } else {
          contribError = 'Contribution calendar data is currently unavailable.';
        }
      } else {
        contribError = 'Live contribution graph could not be loaded right now.';
      }

      setState({
        profile,
        repos,
        contributions,
        totalContributions,
        loading: false,
        profileError,
        contribError,
      });
    }

    load().catch(() => {
      if (!controller.signal.aborted) {
        setState((prev) => ({
          ...prev,
          loading: false,
          profileError: 'Unable to fetch GitHub activity at the moment.',
          contribError: 'Live contribution graph could not be loaded right now.',
        }));
      }
    });

    return () => controller.abort();
  }, [username]);

  return state;
}
