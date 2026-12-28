#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const USERNAME = process.env.GITHUB_USERNAME || 'tricticle';
const DRY_RUN = process.argv.includes('--dry-run');

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(str = '', max = 56) {
  const clean = String(str).replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function relativeDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'recently';
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function computeCurrentStreak(days = []) {
  let streak = 0;
  let i = days.length - 1;
  if (i >= 0 && (days[i].count ?? 0) === 0) i -= 1;
  while (i >= 0 && (days[i].count ?? 0) > 0) {
    streak += 1;
    i -= 1;
  }
  return streak;
}

async function fetchJson(url) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': `${USERNAME}-profile-updater`,
  };
  if (process.env.GITHUB_TOKEN && url.startsWith('https://api.github.com')) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

function buildMockData() {
  return {
    user: { public_repos: 24, followers: 18 },
    repos: [
      {
        name: 'veloop_APPLE_WORM',
        description: '55-level puzzle platform & rewarded-ad economy built with Next.js & Neon PG.',
        html_url: `https://github.com/${USERNAME}/veloop_APPLE_WORM`,
        language: 'TypeScript',
        stargazers_count: 14,
        forks_count: 3,
        pushed_at: new Date().toISOString(),
        archived: false,
      },
      {
        name: 'developer_tools',
        description: '35+ instant developer, SEO & network tools containerized with Docker.',
        html_url: `https://github.com/${USERNAME}/developer_tools`,
        language: 'PHP',
        stargazers_count: 22,
        forks_count: 6,
        pushed_at: new Date(Date.now() - 4 * 86_400_000).toISOString(),
        archived: false,
      },
      {
        name: 'neXTwi',
        description: 'Full-stack microblogging clone with Auth0, geolocation & admin dashboard.',
        html_url: `https://github.com/${USERNAME}/neXTwi`,
        language: 'JavaScript',
        stargazers_count: 19,
        forks_count: 5,
        pushed_at: new Date(Date.now() - 12 * 86_400_000).toISOString(),
        archived: false,
      },
      {
        name: USERNAME,
        description: 'Liquid Glass GitHub profile README & automated GitHub Actions workflow.',
        html_url: `https://github.com/${USERNAME}/${USERNAME}`,
        language: 'SVG',
        stargazers_count: 7,
        forks_count: 1,
        pushed_at: new Date(Date.now() - 1 * 86_400_000).toISOString(),
        archived: false,
      },
    ],
    contributionsTotal: 428,
    currentStreak: 16,
  };
}

async function loadData() {
  if (DRY_RUN) return buildMockData();
  const [user, repos, contrib] = await Promise.all([
    fetchJson(`https://api.github.com/users/${USERNAME}`),
    fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`),
    fetchJson(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`).catch(() => null),
  ]);

  const activeRepos = Array.isArray(repos) ? repos.filter((r) => !r.archived) : [];
  const days = contrib?.contributions ?? [];
  const contributionsTotal =
    contrib?.total?.lastYear ?? days.reduce((sum, d) => sum + (d.count ?? 0), 0);
  const currentStreak = computeCurrentStreak(days);

  return {
    user,
    repos: activeRepos,
    contributionsTotal,
    currentStreak,
  };
}

function renderRecentReposSvg(repos) {
  const items = repos.slice(0, 4);
  const positions = [
    { x: 18, y: 18 },
    { x: 458, y: 18 },
    { x: 18, y: 116 },
    { x: 458, y: 116 },
  ];

  const cards = items
    .map((repo, idx) => {
      const pos = positions[idx];
      const name = escXml(truncate(repo.name, 26));
      const lang = escXml(repo.language || 'Code');
      const desc = escXml(truncate(repo.description || 'Active repository on GitHub.', 52));
      const meta = escXml(
        `★ ${repo.stargazers_count ?? 0}  ·  ⑂ ${repo.forks_count ?? 0}  ·  ${relativeDate(repo.pushed_at)}`,
      );
      return `    <g transform="translate(${pos.x}, ${pos.y})">
      <rect width="424" height="84" rx="16" fill="url(#rrCard)" stroke="url(#rrEdge)" stroke-width="1.1" />
      <text x="20" y="30" class="sans" font-size="15" font-weight="600" fill="#ffffff">${name}</text>
      <text x="404" y="29" text-anchor="end" class="mono" font-size="11" fill="#7dd3fc">${lang}</text>
      <text x="20" y="51" class="sans" font-size="11.5" fill="#cbd5e1">${desc}</text>
      <text x="20" y="70" class="mono" font-size="10.5" fill="#94a3b8">${meta}</text>
    </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="218" viewBox="0 0 900 218" role="img" aria-label="Recently active GitHub repositories">
  <defs>
    <clipPath id="rrClip"><rect x="0" y="0" width="900" height="218" rx="24" /></clipPath>
    <linearGradient id="rrBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050a16" />
      <stop offset="100%" stop-color="#0b1732" />
    </linearGradient>
    <linearGradient id="rrCard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.09" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="rrEdge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="55%" stop-color="#bae6fd" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.28" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#rrClip)">
    <rect width="900" height="218" fill="url(#rrBg)" />
${cards}
  </g>
</svg>
`;
}

function renderStatsSvg({ publicRepos, totalStars, contributionsTotal, currentStreak }) {
  const cells = [
    { label: 'Public Repos', value: String(publicRepos), color: '#ffffff' },
    { label: 'Stars Earned', value: String(totalStars), color: '#e0f2fe' },
    { label: 'Contributions (1y)', value: String(contributionsTotal), color: '#bae6fd' },
    { label: 'Current Streak', value: `${currentStreak}d`, color: '#7dd3fc' },
  ];

  const textNodes = cells
    .map((cell, idx) => {
      const cx = idx * 218 + 109;
      return `      <text x="${cx}" y="40" text-anchor="middle" class="sans" font-size="11.5" font-weight="500" fill="#94a3b8">${escXml(cell.label)}</text>
      <text x="${cx}" y="76" text-anchor="middle" class="mono" font-size="30" font-weight="600" fill="${cell.color}">${escXml(cell.value)}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="128" viewBox="0 0 900 128" role="img" aria-label="Developer metrics summary">
  <defs>
    <clipPath id="stClip"><rect x="0" y="0" width="900" height="128" rx="24" /></clipPath>
    <linearGradient id="stBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060c1b" />
      <stop offset="50%" stop-color="#0d1c3b" />
      <stop offset="100%" stop-color="#060c1b" />
    </linearGradient>
    <linearGradient id="stGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.04" />
    </linearGradient>
    <linearGradient id="stEdge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.46" />
      <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.3" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#stClip)">
    <rect width="900" height="128" fill="url(#stBg)" />
    <rect x="14" y="14" width="872" height="100" rx="20" fill="url(#stGlass)" stroke="url(#stEdge)" stroke-width="1.2" />
    <g transform="translate(14, 14)">
      <line x1="218" y1="22" x2="218" y2="78" stroke="#ffffff" stroke-opacity="0.12" />
      <line x1="436" y1="22" x2="436" y2="78" stroke="#ffffff" stroke-opacity="0.12" />
      <line x1="654" y1="22" x2="654" y2="78" stroke="#ffffff" stroke-opacity="0.12" />
${textNodes}
    </g>
  </g>
</svg>
`;
}

function replaceBlock(markdown, marker, content) {
  const start = `<!--${marker}:START-->`;
  const end = `<!--${marker}:END-->`;
  const pattern = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!pattern.test(markdown)) return markdown;
  return markdown.replace(pattern, `${start}\n${content}\n${end}`);
}

async function main() {
  const data = await loadData();
  const totalStars = data.repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);
  const publicRepos = data.user?.public_repos ?? data.repos.length;
  const recentRepos = [...data.repos]
    .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
    .slice(0, 4);

  const recentSvg = renderRecentReposSvg(recentRepos);
  const statsSvg = renderStatsSvg({
    publicRepos,
    totalStars,
    contributionsTotal: data.contributionsTotal,
    currentStreak: data.currentStreak,
  });

  const recentLinksMd = recentRepos
    .map(
      (r) =>
        `<a href="${escXml(r.html_url)}"><b>${escXml(r.name)}</b></a> (${escXml(r.language || 'Code')}, ${escXml(relativeDate(r.pushed_at))})`,
    )
    .join(' &nbsp;·&nbsp; ');

  const statsSummaryMd = `<sub><b>${publicRepos}</b> public repos · <b>${totalStars}</b> stars earned · <b>${data.contributionsTotal}</b> contributions (last year) · <b>${data.currentStreak}d</b> current streak · <b>36+</b> client websites shipped</sub>`;

  if (DRY_RUN) {
    console.log('[dry-run] Successfully rendered Liquid Glass SVGs and markdown blocks:');
    console.log(`  - publicRepos=${publicRepos}, totalStars=${totalStars}, contributions=${data.contributionsTotal}, streak=${data.currentStreak}`);
    console.log(`  - recent: ${recentRepos.map((r) => r.name).join(', ')}`);
    return;
  }

  await mkdir(resolve(ROOT, 'assets'), { recursive: true });
  await writeFile(resolve(ROOT, 'assets/recent-repos.svg'), recentSvg, 'utf8');
  await writeFile(resolve(ROOT, 'assets/stats.svg'), statsSvg, 'utf8');

  const readmePath = resolve(ROOT, 'README.md');
  let readme = await readFile(readmePath, 'utf8');
  readme = replaceBlock(readme, 'RECENT', recentLinksMd);
  readme = replaceBlock(readme, 'STATS', statsSummaryMd);
  await writeFile(readmePath, readme, 'utf8');
  console.log('Updated assets/recent-repos.svg, assets/stats.svg, and README.md.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
