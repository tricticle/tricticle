export type ThemeMode = 'dark' | 'light';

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

export interface LanguageItem {
  name: string;
  bytes?: number;
  percent: number;
  color: string;
}

export interface ActivityMilestones {
  total90?: number;
  longestStreak?: number;
  bestDay?: string;
  busiestMonth?: string;
}

export const LANGUAGE_COLORS: Record<string, string>;
export function escXml(str?: string): string;
export function truncate(str?: string, max?: number): string;
export function formatIst(date?: Date): string;
export function relativeDate(iso?: string | null): string;
export function buildDynamicMarqueeTerms(
  repos?: SvgRepo[],
  languageBreakdown?: LanguageItem[],
): string[];
export function renderHeroSvg(
  params: {
    name?: string;
    handle?: string;
    location?: string;
    publicRepos?: number;
    totalStars?: number;
    contributionsTotal?: number;
    topLanguage?: string;
    latestRepo?: SvgRepo | null;
  },
  mode?: ThemeMode,
): string;
export function renderMarqueeSvg(terms?: string[], mode?: ThemeMode): string;
export function renderExperienceSvg(syncedAt?: string, mode?: ThemeMode): string;
export function renderTopProjectCardSvg(
  repo: SvgRepo,
  index?: number,
  mode?: ThemeMode,
): string;
export function renderRecentCardSvg(
  repo: SvgRepo,
  index?: number,
  mode?: ThemeMode,
): string;
export function renderStatsSvg(
  params: {
    publicRepos?: number;
    totalStars?: number;
    contributionsTotal?: number;
    currentStreak?: number;
  },
  mode?: ThemeMode,
): string;
export function renderLanguagesSvg(
  languages?: LanguageItem[],
  mode?: ThemeMode,
): string;
export function renderActivitySvg(
  days?: ContributionDay[],
  milestones?: ActivityMilestones,
  mode?: ThemeMode,
): string;
export function renderSnakeSvg(
  days?: ContributionDay[],
  total?: number,
  longestStreak?: number,
  mode?: ThemeMode,
): string;
export function svgToDataUri(svg: string): string;
