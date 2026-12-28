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

export interface KitAsset {
  path: string;
  previewUrl: string;
  raw: string;
  title: string;
  dimensions: string;
  description: string;
}

export const README_RAW = readmeRaw;
export const UPDATE_SCRIPT_RAW = updateScriptRaw;
export const WORKFLOW_RAW = workflowRaw;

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
    title: 'Stack Marquee',
    dimensions: '900 × 62',
    description: 'Seamless scrolling Liquid Glass ribbon displaying your full updated technical stack.',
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
    title: 'Top Projects',
    dimensions: '900 × 260',
    description: 'Three refractive glass cards: VELoop Rewards, DEV Toolz Pro, and neXTwi.',
  },
  {
    path: 'assets/recent-repos.svg',
    previewUrl: recentReposUrl,
    raw: recentReposRaw,
    title: 'Recently Active Repos',
    dimensions: '900 × 218',
    description: 'Rebuilt automatically every 6 hours by scripts/update.mjs from live GitHub pushes.',
  },
  {
    path: 'assets/stats.svg',
    previewUrl: statsUrl,
    raw: statsRaw,
    title: 'Numbers Row',
    dimensions: '900 × 128',
    description: 'Summary row updated by scripts/update.mjs with repos, stars, contributions, and streak.',
  },
  {
    path: 'assets/snake-dark.svg',
    previewUrl: snakeDarkUrl,
    raw: snakeDarkRaw,
    title: 'Contribution Snake (Dark)',
    dimensions: '900 × 170',
    description: 'Preview snake for GitHub dark mode; replaced with your live graph by Platane/snk.',
  },
  {
    path: 'assets/snake-light.svg',
    previewUrl: snakeLightUrl,
    raw: snakeLightRaw,
    title: 'Contribution Snake (Light)',
    dimensions: '900 × 170',
    description: 'Preview snake for GitHub light mode; replaced with your live graph by Platane/snk.',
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

export const FULL_STACK_LINE = [
  'JavaScript (ES6+)',
  'TypeScript',
  'PHP',
  'HTML5',
  'CSS3',
  'SQL',
  'React',
  'Next.js',
  'Node.js',
  'Express.js',
  'Tailwind CSS',
  'Bootstrap',
  'jQuery',
  'MongoDB',
  'Mongoose',
  'PostgreSQL (Neon)',
  'Drizzle ORM',
  'REST APIs',
  'Serverless Functions',
  'Auth0',
  'Better Auth',
  'Docker',
  'CI/CD',
  'Git',
  'GitHub',
  'Vercel',
  'Render',
  'Netlify',
  'Cloudflare',
  'Technical SEO',
  'GEO',
  'AEO',
];

export const TOP_PROJECT_LINKS = [
  {
    name: 'VELoop Rewards',
    live: 'https://veloopappleworm.vercel.app',
    code: 'https://github.com/tricticle/veloop_APPLE_WORM',
  },
  {
    name: 'DEV Toolz Pro',
    live: 'https://developer-toolz.onrender.com',
    code: 'https://github.com/tricticle/developer_tools',
  },
  {
    name: 'neXTwi',
    live: 'https://nextwi.vercel.app',
    code: 'https://github.com/tricticle/neXTwi',
  },
];

export const RECENT_REPO_LINKS = [
  { name: 'veloop_APPLE_WORM', lang: 'TypeScript', href: 'https://github.com/tricticle/veloop_APPLE_WORM' },
  { name: 'developer_tools', lang: 'PHP', href: 'https://github.com/tricticle/developer_tools' },
  { name: 'neXTwi', lang: 'JavaScript', href: 'https://github.com/tricticle/neXTwi' },
  { name: 'tricticle', lang: 'SVG', href: 'https://github.com/tricticle/tricticle' },
];
