export interface SvgCommit {
  sha: string;
  message: string;
  url: string;
  date: string | null;
  additions: number;
  deletions: number;
  filesChanged: number;
  topFiles: string[];
}

export interface SvgRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage?: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork?: boolean;
  archived?: boolean;
  latestCommit?: SvgCommit | null;
}

export interface ContributionDay {
  date?: string;
  count: number;
  level: number;
}

export function escXml(str?: string): string;
export function truncate(str?: string, max?: number): string;
export function relativeDate(iso?: string | null): string;
export function buildDynamicMarqueeTerms(repos?: SvgRepo[]): string[];
export function renderHeroSvg(params: {
  name?: string;
  handle?: string;
  location?: string;
  publicRepos?: number;
  totalStars?: number;
  contributionsTotal?: number;
  topLanguage?: string;
  latestRepo?: SvgRepo | null;
}): string;
export function renderMarqueeSvg(terms?: string[]): string;
export function renderExperienceSvg(syncedAt?: string): string;
export function renderTopProjectsSvg(topRepos?: SvgRepo[]): string;
export function renderRecentReposSvg(recentRepos?: SvgRepo[]): string;
export function renderStatsSvg(params: {
  publicRepos?: number;
  totalStars?: number;
  contributionsTotal?: number;
  currentStreak?: number;
}): string;
export function renderSnakeSvg(
  days?: ContributionDay[],
  total?: number,
  longestStreak?: number,
  mode?: 'dark' | 'light',
): string;
export function svgToDataUri(svg: string): string;
