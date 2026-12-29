import heroDarkUrl from '../assets/hero-dark.svg?url';
import heroDarkRaw from '../assets/hero-dark.svg?raw';
import heroLightUrl from '../assets/hero-light.svg?url';
import heroLightRaw from '../assets/hero-light.svg?raw';

import marqueeDarkUrl from '../assets/marquee-dark.svg?url';
import marqueeDarkRaw from '../assets/marquee-dark.svg?raw';
import marqueeLightUrl from '../assets/marquee-light.svg?url';
import marqueeLightRaw from '../assets/marquee-light.svg?raw';

import experienceDarkUrl from '../assets/experience-dark.svg?url';
import experienceDarkRaw from '../assets/experience-dark.svg?raw';
import experienceLightUrl from '../assets/experience-light.svg?url';
import experienceLightRaw from '../assets/experience-light.svg?raw';

import top1DarkUrl from '../assets/top-1-dark.svg?url';
import top1DarkRaw from '../assets/top-1-dark.svg?raw';
import top1LightUrl from '../assets/top-1-light.svg?url';
import top1LightRaw from '../assets/top-1-light.svg?raw';

import top2DarkUrl from '../assets/top-2-dark.svg?url';
import top2DarkRaw from '../assets/top-2-dark.svg?raw';
import top2LightUrl from '../assets/top-2-light.svg?url';
import top2LightRaw from '../assets/top-2-light.svg?raw';

import top3DarkUrl from '../assets/top-3-dark.svg?url';
import top3DarkRaw from '../assets/top-3-dark.svg?raw';
import top3LightUrl from '../assets/top-3-light.svg?url';
import top3LightRaw from '../assets/top-3-light.svg?raw';

import recent1DarkUrl from '../assets/recent-1-dark.svg?url';
import recent1DarkRaw from '../assets/recent-1-dark.svg?raw';
import recent1LightUrl from '../assets/recent-1-light.svg?url';
import recent1LightRaw from '../assets/recent-1-light.svg?raw';

import recent2DarkUrl from '../assets/recent-2-dark.svg?url';
import recent2DarkRaw from '../assets/recent-2-dark.svg?raw';
import recent2LightUrl from '../assets/recent-2-light.svg?url';
import recent2LightRaw from '../assets/recent-2-light.svg?raw';

import recent3DarkUrl from '../assets/recent-3-dark.svg?url';
import recent3DarkRaw from '../assets/recent-3-dark.svg?raw';
import recent3LightUrl from '../assets/recent-3-light.svg?url';
import recent3LightRaw from '../assets/recent-3-light.svg?raw';

import recent4DarkUrl from '../assets/recent-4-dark.svg?url';
import recent4DarkRaw from '../assets/recent-4-dark.svg?raw';
import recent4LightUrl from '../assets/recent-4-light.svg?url';
import recent4LightRaw from '../assets/recent-4-light.svg?raw';

import statsDarkUrl from '../assets/stats-dark.svg?url';
import statsDarkRaw from '../assets/stats-dark.svg?raw';
import statsLightUrl from '../assets/stats-light.svg?url';
import statsLightRaw from '../assets/stats-light.svg?raw';

import languagesDarkUrl from '../assets/languages-dark.svg?url';
import languagesDarkRaw from '../assets/languages-dark.svg?raw';
import languagesLightUrl from '../assets/languages-light.svg?url';
import languagesLightRaw from '../assets/languages-light.svg?raw';

import activityDarkUrl from '../assets/activity-dark.svg?url';
import activityDarkRaw from '../assets/activity-dark.svg?raw';
import activityLightUrl from '../assets/activity-light.svg?url';
import activityLightRaw from '../assets/activity-light.svg?raw';

import snakeDarkUrl from '../assets/snake-dark.svg?url';
import snakeDarkRaw from '../assets/snake-dark.svg?raw';
import snakeLightUrl from '../assets/snake-light.svg?url';
import snakeLightRaw from '../assets/snake-light.svg?raw';

import readmeRaw from '../README.md?raw';
import updateScriptRaw from '../scripts/update.mjs?raw';
import svgRenderersRaw from '../scripts/svgRenderers.mjs?raw';
import workflowRaw from '../.github/workflows/profile.yml?raw';
import notifyWorkflowRaw from '../scripts/notify-profile.example.yml?raw';

export type AssetPairKey =
  | 'hero'
  | 'marquee'
  | 'experience'
  | 'top1'
  | 'top2'
  | 'top3'
  | 'recent1'
  | 'recent2'
  | 'recent3'
  | 'recent4'
  | 'stats'
  | 'languages'
  | 'activity'
  | 'snake';

export interface KitAssetPair {
  key: AssetPairKey;
  darkPath: string;
  lightPath: string;
  darkUrl: string;
  lightUrl: string;
  darkRaw: string;
  lightRaw: string;
  title: string;
  dimensions: string;
  description: string;
}

export const USERNAME = 'tricticle';
export const README_RAW = readmeRaw;
export const UPDATE_SCRIPT_RAW = updateScriptRaw;
export const SVG_RENDERERS_RAW = svgRenderersRaw;
export const WORKFLOW_RAW = workflowRaw;
export const NOTIFY_WORKFLOW_RAW = notifyWorkflowRaw;

export const KIT_ASSET_PAIRS: KitAssetPair[] = [
  {
    key: 'hero',
    darkPath: 'assets/hero-dark.svg',
    lightPath: 'assets/hero-light.svg',
    darkUrl: heroDarkUrl,
    lightUrl: heroLightUrl,
    darkRaw: heroDarkRaw,
    lightRaw: heroLightRaw,
    title: 'Hero Banner',
    dimensions: '640 × 304',
    description: 'Mobile-friendly dual-theme banner with live repos, stars, commits, and latest repo.',
  },
  {
    key: 'marquee',
    darkPath: 'assets/marquee-dark.svg',
    lightPath: 'assets/marquee-light.svg',
    darkUrl: marqueeDarkUrl,
    lightUrl: marqueeLightUrl,
    darkRaw: marqueeDarkRaw,
    lightRaw: marqueeLightRaw,
    title: 'Dynamic Stack Marquee',
    dimensions: '640 × 104',
    description: 'Seamless dual-row infinite chip marquee with pulsing dots, aurora orbs, glass sheen, and animated rim.',
  },
  {
    key: 'experience',
    darkPath: 'assets/experience-dark.svg',
    lightPath: 'assets/experience-light.svg',
    darkUrl: experienceDarkUrl,
    lightUrl: experienceLightUrl,
    darkRaw: experienceDarkRaw,
    lightRaw: experienceLightRaw,
    title: 'Experience & Education',
    dimensions: '640 × 456',
    description: 'Stacked layout for readable phone typography with IST sync timestamp.',
  },
  {
    key: 'top1',
    darkPath: 'assets/top-1-dark.svg',
    lightPath: 'assets/top-1-light.svg',
    darkUrl: top1DarkUrl,
    lightUrl: top1LightUrl,
    darkRaw: top1DarkRaw,
    lightRaw: top1LightRaw,
    title: 'Top Project Card #1',
    dimensions: '380 × 226',
    description: 'Individually clickable card linking directly to your top starred repository.',
  },
  {
    key: 'top2',
    darkPath: 'assets/top-2-dark.svg',
    lightPath: 'assets/top-2-light.svg',
    darkUrl: top2DarkUrl,
    lightUrl: top2LightUrl,
    darkRaw: top2DarkRaw,
    lightRaw: top2LightRaw,
    title: 'Top Project Card #2',
    dimensions: '380 × 226',
    description: 'Individually clickable card linking directly to your second ranked repository.',
  },
  {
    key: 'top3',
    darkPath: 'assets/top-3-dark.svg',
    lightPath: 'assets/top-3-light.svg',
    darkUrl: top3DarkUrl,
    lightUrl: top3LightUrl,
    darkRaw: top3DarkRaw,
    lightRaw: top3LightRaw,
    title: 'Top Project Card #3',
    dimensions: '380 × 226',
    description: 'Individually clickable card linking directly to your third ranked repository.',
  },
  {
    key: 'recent1',
    darkPath: 'assets/recent-1-dark.svg',
    lightPath: 'assets/recent-1-light.svg',
    darkUrl: recent1DarkUrl,
    lightUrl: recent1LightUrl,
    darkRaw: recent1DarkRaw,
    lightRaw: recent1LightRaw,
    title: 'Recently Updated Card #1',
    dimensions: '400 × 196',
    description: 'Clickable card linking straight to the latest pushed commit.',
  },
  {
    key: 'recent2',
    darkPath: 'assets/recent-2-dark.svg',
    lightPath: 'assets/recent-2-light.svg',
    darkUrl: recent2DarkUrl,
    lightUrl: recent2LightUrl,
    darkRaw: recent2DarkRaw,
    lightRaw: recent2LightRaw,
    title: 'Recently Updated Card #2',
    dimensions: '400 × 196',
    description: 'Clickable card linking straight to the second most recent commit.',
  },
  {
    key: 'recent3',
    darkPath: 'assets/recent-3-dark.svg',
    lightPath: 'assets/recent-3-light.svg',
    darkUrl: recent3DarkUrl,
    lightUrl: recent3LightUrl,
    darkRaw: recent3DarkRaw,
    lightRaw: recent3LightRaw,
    title: 'Recently Updated Card #3',
    dimensions: '400 × 196',
    description: 'Clickable card linking straight to the third most recent commit.',
  },
  {
    key: 'recent4',
    darkPath: 'assets/recent-4-dark.svg',
    lightPath: 'assets/recent-4-light.svg',
    darkUrl: recent4DarkUrl,
    lightUrl: recent4LightUrl,
    darkRaw: recent4DarkRaw,
    lightRaw: recent4LightRaw,
    title: 'Recently Updated Card #4',
    dimensions: '400 × 196',
    description: 'Clickable card linking straight to the fourth most recent commit.',
  },
  {
    key: 'stats',
    darkPath: 'assets/stats-dark.svg',
    lightPath: 'assets/stats-light.svg',
    darkUrl: statsDarkUrl,
    lightUrl: statsLightUrl,
    darkRaw: statsDarkRaw,
    lightRaw: statsLightRaw,
    title: 'Numbers 2×2 Grid',
    dimensions: '640 × 236',
    description: 'Large-type 2×2 grid for mobile clarity: repos, stars, contributions, streak.',
  },
  {
    key: 'languages',
    darkPath: 'assets/languages-dark.svg',
    lightPath: 'assets/languages-light.svg',
    darkUrl: languagesDarkUrl,
    lightUrl: languagesLightUrl,
    darkRaw: languagesDarkRaw,
    lightRaw: languagesLightRaw,
    title: 'Language Breakdown',
    dimensions: '640 × 232',
    description: 'Byte-weighted language distribution bar and legend across non-archived repos.',
  },
  {
    key: 'activity',
    darkPath: 'assets/activity-dark.svg',
    lightPath: 'assets/activity-light.svg',
    darkUrl: activityDarkUrl,
    lightUrl: activityLightUrl,
    darkRaw: activityDarkRaw,
    lightRaw: activityLightRaw,
    title: '90-Day Activity Sparkline',
    dimensions: '640 × 252',
    description: 'Area sparkline plus 90-day total, longest streak, best day, and busiest month.',
  },
  {
    key: 'snake',
    darkPath: 'assets/snake-dark.svg',
    lightPath: 'assets/snake-light.svg',
    darkUrl: snakeDarkUrl,
    lightUrl: snakeLightUrl,
    darkRaw: snakeDarkRaw,
    lightRaw: snakeLightRaw,
    title: 'Contribution Snake',
    dimensions: '640 × 178',
    description: '36-week contribution snake sized for crisp mobile cells.',
  },
];

export const PAIR_MAP: Record<AssetPairKey, KitAssetPair> = KIT_ASSET_PAIRS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<AssetPairKey, KitAssetPair>,
);

export const INITIAL_LINKS = (() => {
  const topMatches = [...readmeRaw.matchAll(/<!--TOP:START-->([\s\S]*?)<!--TOP:END-->/g)];
  const recentMatches = [...readmeRaw.matchAll(/<!--RECENT:START-->([\s\S]*?)<!--RECENT:END-->/g)];
  const updatedMatch = readmeRaw.match(/<!--UPDATED:START-->[\s\S]*?<b>([^<]+)<\/b>/);

  const extractHrefs = (block?: string) =>
    block ? [...block.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]) : [];

  return {
    top: extractHrefs(topMatches[0]?.[1]),
    recent: extractHrefs(recentMatches[0]?.[1]),
    syncedAt: updatedMatch?.[1] || '',
  };
})();

export const SOCIAL_BADGES = [
  { label: 'GitHub', href: 'https://github.com/tricticle', logo: 'github', color: 'e0f2fe' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tricticle', logo: 'linkedin', color: '7dd3fc' },
  { label: 'X', href: 'https://x.com/tricticle', logo: 'x', color: 'e0f2fe' },
  { label: 'Telegram', href: 'https://t.me/tricticle', logo: 'telegram', color: '7dd3fc' },
  { label: 'YouTube', href: 'https://www.youtube.com/@tricticle', logo: 'youtube', color: 'bae6fd' },
  { label: 'Reddit', href: 'https://www.reddit.com/user/tricticle', logo: 'reddit', color: '93c5fd' },
  { label: 'Facebook', href: 'https://www.facebook.com/tricticle', logo: 'facebook', color: '93c5fd' },
  { label: 'Replit', href: 'https://replit.com/@tricticle', logo: 'replit', color: 'bae6fd' },
  { label: 'Email', href: 'mailto:tricticle@gmail.com', logo: 'gmail', color: 'e0f2fe' },
  { label: 'Links', href: 'https://zaap.bio/tricticle', logo: 'linktree', color: '7dd3fc' },
];
