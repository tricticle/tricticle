export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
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
  open_issues_count: number;
  topics: string[];
  pushed_at: string;
  created_at: string;
  fork: boolean;
  archived: boolean;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionSummary {
  total: number;
  currentStreak: number;
  longestStreak: number;
  days: ContributionDay[];
  isLive: boolean;
}

export interface PortfolioData {
  user: GitHubUser | null;
  repos: GitHubRepo[];
  totalStars: number;
  contributions: ContributionSummary;
  isLive: boolean;
}

const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1,
    name: 'DEV-Toolz-Pro',
    description:
      'All-in-one SEO and developer toolbox suite featuring a live split-pane Markdown editor, CSS gradient generator, color converter, code formatter, and social card previewers.',
    html_url: 'https://github.com/tricticle',
    homepage: 'https://tricticle.in',
    language: 'JavaScript',
    stargazers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    topics: ['developer-tools', 'seo', 'markdown', 'nextjs'],
    pushed_at: '2026-12-01T10:00:00Z',
    created_at: '2024-02-10T10:00:00Z',
    fork: false,
    archived: false,
  },
  {
    id: 2,
    name: 'neXTwi',
    description:
      'Twitter/X full-stack clone equipped with an admin dashboard, geolocation features, and real-time feed interactions built with Next.js.',
    html_url: 'https://github.com/tricticle',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    topics: ['nextjs', 'mongodb', 'full-stack'],
    pushed_at: '2026-11-18T10:00:00Z',
    created_at: '2024-06-14T10:00:00Z',
    fork: false,
    archived: false,
  },
  {
    id: 3,
    name: 'wallipy',
    description:
      'Wallpaper discovery web app powered by the Reddit API with curated high-resolution feeds and fluid browsing.',
    html_url: 'https://github.com/tricticle',
    homepage: null,
    language: 'JavaScript',
    stargazers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    topics: ['react', 'reddit-api', 'wallpapers'],
    pushed_at: '2026-10-09T10:00:00Z',
    created_at: '2023-11-22T10:00:00Z',
    fork: false,
    archived: false,
  },
  {
    id: 4,
    name: 'tricticle',
    description:
      'GitHub profile README repository with custom calligraphic SVG wordmark and automated profile workflow.',
    html_url: 'https://github.com/tricticle/tricticle',
    homepage: 'https://github.com/tricticle',
    language: 'SVG',
    stargazers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    topics: ['profile', 'readme', 'github-actions'],
    pushed_at: '2026-12-27T10:00:00Z',
    created_at: '2023-01-12T10:00:00Z',
    fork: false,
    archived: false,
  },
];

function computeStreaks(days: ContributionDay[]): { current: number; longest: number } {
  let longest = 0;
  let running = 0;
  for (const day of days) {
    if (day.count > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  let idx = days.length - 1;
  // Allow today to have 0 contributions without breaking an active streak ending yesterday
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].count > 0) {
    current += 1;
    idx -= 1;
  }

  return { current, longest };
}

function buildEmptyYearDays(): ContributionDay[] {
  const days: ContributionDay[] = [];
  const today = new Date();
  for (let i = 363; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({
      date: d.toISOString().slice(0, 10),
      count: 0,
      level: 0,
    });
  }
  return days;
}

export async function fetchGitHubPortfolio(username: string): Promise<PortfolioData> {
  const [userRes, reposRes, contribRes] = await Promise.allSettled([
    fetch(`https://api.github.com/users/${username}`, {
      headers: { Accept: 'application/vnd.github+json' },
    }),
    fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`, {
      headers: { Accept: 'application/vnd.github+json' },
    }),
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`),
  ]);

  let user: GitHubUser | null = null;
  let repos: GitHubRepo[] = [];
  let isLive = false;

  if (userRes.status === 'fulfilled' && userRes.value.ok) {
    user = (await userRes.value.json()) as GitHubUser;
    isLive = true;
  }

  if (reposRes.status === 'fulfilled' && reposRes.value.ok) {
    const fetched = (await reposRes.value.json()) as GitHubRepo[];
    if (Array.isArray(fetched) && fetched.length > 0) {
      repos = fetched.filter((repo) => !repo.archived);
      isLive = true;
    }
  }

  if (repos.length === 0) {
    repos = FALLBACK_REPOS;
  }

  const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);

  let contributions: ContributionSummary = {
    total: 0,
    currentStreak: 0,
    longestStreak: 0,
    days: buildEmptyYearDays(),
    isLive: false,
  };

  if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
    const payload = (await contribRes.value.json()) as {
      total?: Record<string, number>;
      contributions?: Array<{ date: string; count: number; level: number }>;
    };
    if (Array.isArray(payload.contributions) && payload.contributions.length > 0) {
      const days: ContributionDay[] = payload.contributions.slice(-364).map((d) => ({
        date: d.date,
        count: d.count,
        level: Math.min(4, Math.max(0, d.level)) as 0 | 1 | 2 | 3 | 4,
      }));
      const total =
        payload.total?.lastYear ?? days.reduce((acc, item) => acc + item.count, 0);
      const { current, longest } = computeStreaks(days);
      contributions = {
        total,
        currentStreak: current,
        longestStreak: longest,
        days,
        isLive: true,
      };
    }
  }

  return {
    user,
    repos,
    totalStars,
    contributions,
    isLive,
  };
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears}y ago`;
}
