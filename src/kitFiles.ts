import heroUrl from '../assets/hero.svg?url';
import heroRaw from '../assets/hero.svg?raw';
import marqueeUrl from '../assets/marquee.svg?url';
import marqueeRaw from '../assets/marquee.svg?raw';
import experienceUrl from '../assets/experience.svg?url';
import experienceRaw from '../assets/experience.svg?raw';
import topProjectsUrl from '../assets/top-projects.svg?url';
import topProjectsRaw from '../assets/top-projects.svg?raw';
import recentReposUrl from '../assets/recent-repos.svg?url';
import recentReposRaw from '../assets/recent-repos.svg?raw';
import statsUrl from '../assets/stats.svg?url';
import statsRaw from '../assets/stats.svg?raw';
import snakeDarkUrl from '../assets/snake-dark.svg?url';
import snakeDarkRaw from '../assets/snake-dark.svg?raw';
import snakeLightUrl from '../assets/snake-light.svg?url';
import snakeLightRaw from '../assets/snake-light.svg?raw';
import readmeRaw from '../README.md?raw';
import updateScriptRaw from '../scripts/update.mjs?raw';
import workflowRaw from '../.github/workflows/profile.yml?raw';
import notifyWorkflowRaw from '../scripts/notify-profile.example.yml?raw';

export interface KitAsset {
  path: string;
  previewUrl: string;
  raw: string;
  title: string;
  dimensions: string;
  description: string;
}

export const USERNAME = 'tricticle';
export const README_RAW = readmeRaw;
export const UPDATE_SCRIPT_RAW = updateScriptRaw;
export const WORKFLOW_RAW = workflowRaw;
export const NOTIFY_WORKFLOW_RAW = notifyWorkflowRaw;

export const KIT_ASSETS: KitAsset[] = [
  {
    path: 'assets/hero.svg',
    previewUrl: heroUrl,
    raw: heroRaw,
    title: 'Hero Banner',
    dimensions: '900 × 330',
    description: 'Animated iOS 27 Liquid Glass banner with Vighnesh Salvi, drifting optical caustics, and cycling subtitle lines.',
  },
  {
    path: 'assets/marquee.svg',
    previewUrl: marqueeUrl,
    raw: marqueeRaw,
    title: 'Dynamic Stack Marquee',
    dimensions: '900 × 62',
    description: 'Dynamically generated from real GitHub repository languages and topics on every sync.',
  },
  {
    path: 'assets/experience.svg',
    previewUrl: experienceUrl,
    raw: experienceRaw,
    title: 'Experience & Education',
    dimensions: '900 × 340',
    description: 'VELoop Rewards, Softweb (36+ sites), VNSGU BCA (Mar 2024), and both certifications.',
  },
  {
    path: 'assets/top-projects.svg',
    previewUrl: topProjectsUrl,
    raw: topProjectsRaw,
    title: 'Dynamic Top Projects',
    dimensions: '900 × 260',
    description: 'Automatically ranked by GitHub stars, forks, and recent push date.',
  },
  {
    path: 'assets/recent-repos.svg',
    previewUrl: recentReposUrl,
    raw: recentReposRaw,
    title: 'Recently Updated Code',
    dimensions: '900 × 266',
    description: 'Shows latest commit message, changed files, +add / -del line diffs, and short SHA.',
  },
  {
    path: 'assets/stats.svg',
    previewUrl: statsUrl,
    raw: statsRaw,
    title: 'Dynamic Numbers Row',
    dimensions: '900 × 128',
    description: 'Live public repos, stars earned, yearly contributions, and current streak.',
  },
  {
    path: 'assets/snake-dark.svg',
    previewUrl: snakeDarkUrl,
    raw: snakeDarkRaw,
    title: 'Contribution Snake (Dark)',
    dimensions: '900 × 170',
    description: 'Replaced with your live contribution graph by Platane/snk in GitHub Actions.',
  },
  {
    path: 'assets/snake-light.svg',
    previewUrl: snakeLightUrl,
    raw: snakeLightRaw,
    title: 'Contribution Snake (Light)',
    dimensions: '900 × 170',
    description: 'Replaced with your live contribution graph by Platane/snk in GitHub Actions.',
  },
];

export const ASSET_URLS = {
  hero: heroUrl,
  marquee: marqueeUrl,
  experience: experienceUrl,
  topProjects: topProjectsUrl,
  recentRepos: recentReposUrl,
  stats: statsUrl,
  snakeDark: snakeDarkUrl,
  snakeLight: snakeLightUrl,
};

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
