import heroGlassArtwork from '../assets/images/liquid_glass_hero_backdrop_1798403594070.jpg';
import devToolzArtwork from '../assets/images/project_dev_toolz_1798403592944.jpg';
import nextwiArtwork from '../assets/images/project_nextwi_1798403593685.jpg';
import wallipyArtwork from '../assets/images/project_wallipy_1798403595048.jpg';

export interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  href: string;
}

export const HERO_ARTWORK = heroGlassArtwork;

export const PROJECT_ARTWORKS: Record<string, string> = {
  devtoolz: devToolzArtwork,
  'dev-toolz': devToolzArtwork,
  'dev-toolz-pro': devToolzArtwork,
  nextwi: nextwiArtwork,
  wallipy: wallipyArtwork,
};

export const ARTWORK_POOL = [devToolzArtwork, nextwiArtwork, wallipyArtwork];

export const PROFILE = {
  name: 'Vighnesh Salvi',
  handle: '@tricticle',
  username: 'tricticle',
  location: 'Mumbai, India',
  summary:
    "Web developer and designer based in Mumbai. I build MERN-stack apps, and I'm currently learning Next.js and Kotlin. Open to collaborating on full-stack projects.",
  githubUrl: 'https://github.com/tricticle',
  cyclingRoles: [
    'Full-stack developer',
    'MERN-stack & Next.js',
    'Docker & CI/CD',
    'Node, MongoDB & SEO',
  ],
};

export const STACK_MARQUEE = [
  'HTML',
  'CSS',
  'JavaScript',
  'Python',
  'PHP',
  'Java',
  'C/C++',
  'React',
  'Next.js',
  'Express',
  'Angular',
  'Bootstrap',
  'jQuery',
  'MongoDB',
  'SQL',
  'Git',
  'Vercel',
  'SEO',
  'Docker',
  'CI/CD',
];

export const STACK_GROUPS = [
  {
    label: 'Languages',
    value: 'HTML · CSS · JavaScript · Python · PHP · Java · C · C++',
  },
  {
    label: 'Frameworks',
    value: 'React · Next.js · Express · Angular · Bootstrap · jQuery',
  },
  {
    label: 'Data & Cloud',
    value: 'MongoDB · SQL · Docker · CI/CD · Vercel',
  },
  {
    label: 'Workflow & Craft',
    value: 'Git · GitHub · Web Hosting · SEO Optimization · Kotlin (learning)',
  },
];

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@tricticle',
    href: 'https://github.com/tricticle',
  },
  {
    id: 'x',
    label: 'X',
    handle: '@tricticle',
    href: 'https://x.com/tricticle',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: '@tricticle',
    href: 'https://t.me/tricticle',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/tricticle',
    href: 'https://www.linkedin.com/in/tricticle',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'tricticle',
    href: 'https://www.facebook.com/tricticle',
  },
  {
    id: 'reddit',
    label: 'Reddit',
    handle: 'u/tricticle',
    href: 'https://www.reddit.com/user/tricticle',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@tricticle',
    href: 'https://www.youtube.com/@tricticle',
  },
  {
    id: 'replit',
    label: 'Replit',
    handle: '@tricticle',
    href: 'https://replit.com/@tricticle',
  },
  {
    id: 'zaap',
    label: 'Bio Links',
    handle: 'zaap.bio/tricticle',
    href: 'https://zaap.bio/tricticle',
  },
  {
    id: 'naukri',
    label: 'Naukri.com',
    handle: 'Profile',
    href: 'https://www.naukri.com/mnjuser/profile?id=&altresid',
  },
];
