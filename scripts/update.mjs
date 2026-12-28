#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const USERNAME = process.env.GITHUB_USERNAME || 'tricticle';
const DRY_RUN = process.argv.includes('--dry-run');
const MAX_TOP = 3;
const MAX_RECENT = 4;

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
  const mins = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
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
    'User-Agent': `${USERNAME}-profile-sync`,
  };
  if (process.env.GITHUB_TOKEN && url.startsWith('https://api.github.com')) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function fetchLatestCommit(owner, repo) {
  try {
    const list = await fetchJson(
      `https://api.github.com/repos/${owner}/${repo}/commits?per_page=1`,
    );
    const head = Array.isArray(list) ? list[0] : null;
    if (!head?.sha) return null;

    const detail = await fetchJson(
      `https://api.github.com/repos/${owner}/${repo}/commits/${head.sha}`,
    ).catch(() => head);

    const files = Array.isArray(detail.files)
      ? detail.files.map((f) => f.filename).filter(Boolean)
      : [];
    const firstLine = String(head.commit?.message || 'Update repository')
      .split('\n')[0]
      .trim();

    return {
      sha: head.sha.slice(0, 7),
      message: firstLine,
      url: head.html_url || `https://github.com/${owner}/${repo}/commit/${head.sha}`,
      date: head.commit?.author?.date || head.commit?.committer?.date || null,
      additions: detail.stats?.additions ?? 0,
      deletions: detail.stats?.deletions ?? 0,
      filesChanged: files.length,
      topFiles: files.slice(0, 2),
    };
  } catch {
    return null;
  }
}

function buildMockData() {
  const now = Date.now();
  return {
    user: { public_repos: 24, followers: 18 },
    repos: [
      {
        name: 'veloop_APPLE_WORM',
        description: 'Server-authoritative 55-level puzzle game & rewarded-ad economy.',
        html_url: `https://github.com/${USERNAME}/veloop_APPLE_WORM`,
        homepage: 'https://veloopappleworm.vercel.app',
        language: 'TypeScript',
        topics: ['nextjs', 'drizzle-orm', 'postgresql', 'pwa'],
        stargazers_count: 14,
        forks_count: 3,
        pushed_at: new Date(now - 2 * 3_600_000).toISOString(),
        archived: false,
        fork: false,
        latestCommit: {
          sha: '8f3a1c2',
          message: 'feat(wallet): enforce single-use HMAC idempotency keys',
          url: `https://github.com/${USERNAME}/veloop_APPLE_WORM/commit/8f3a1c2`,
          date: new Date(now - 2 * 3_600_000).toISOString(),
          additions: 64,
          deletions: 12,
          filesChanged: 3,
          topFiles: ['src/lib/wallet.ts', 'src/app/api/claim/route.ts'],
        },
      },
      {
        name: 'developer_tools',
        description: '35+ instant developer, SEO & network tools containerized with Docker.',
        html_url: `https://github.com/${USERNAME}/developer_tools`,
        homepage: 'https://developer-toolz.onrender.com',
        language: 'PHP',
        topics: ['seo', 'docker', 'ci-cd', 'devtools'],
        stargazers_count: 22,
        forks_count: 6,
        pushed_at: new Date(now - 28 * 3_600_000).toISOString(),
        archived: false,
        fork: false,
        latestCommit: {
          sha: '4d92e0b',
          message: 'fix(dns): handle IPv6 AAAA lookup timeouts gracefully',
          url: `https://github.com/${USERNAME}/developer_tools/commit/4d92e0b`,
          date: new Date(now - 28 * 3_600_000).toISOString(),
          additions: 28,
          deletions: 9,
          filesChanged: 2,
          topFiles: ['tools/dns-lookup.php', 'Dockerfile'],
        },
      },
      {
        name: 'neXTwi',
        description: 'Full-stack microblogging clone with Auth0, geolocation & admin panel.',
        html_url: `https://github.com/${USERNAME}/neXTwi`,
        homepage: 'https://nextwi.vercel.app',
        language: 'JavaScript',
        topics: ['react', 'express', 'mongodb', 'auth0'],
        stargazers_count: 19,
        forks_count: 5,
        pushed_at: new Date(now - 5 * 86_400_000).toISOString(),
        archived: false,
        fork: false,
        latestCommit: {
          sha: 'c17b4e9',
          message: 'perf(api): paginate admin moderation feed queries',
          url: `https://github.com/${USERNAME}/neXTwi/commit/c17b4e9`,
          date: new Date(now - 5 * 86_400_000).toISOString(),
          additions: 41,
          deletions: 17,
          filesChanged: 2,
          topFiles: ['api/admin/posts.js', 'src/pages/Admin.jsx'],
        },
      },
      {
        name: USERNAME,
        description: 'Dynamic Liquid Glass GitHub profile README & live commit sync.',
        html_url: `https://github.com/${USERNAME}/${USERNAME}`,
        homepage: '',
        language: 'SVG',
        topics: ['github-actions', 'readme', 'liquid-glass'],
        stargazers_count: 7,
        forks_count: 1,
        pushed_at: new Date(now - 30 * 60_000).toISOString(),
        archived: false,
        fork: false,
        latestCommit: {
          sha: 'a90e3f1',
          message: 'chore: switch profile updater to dynamic commit diffs',
          url: `https://github.com/${USERNAME}/${USERNAME}/commit/a90e3f1`,
          date: new Date(now - 30 * 60_000).toISOString(),
          additions: 112,
          deletions: 38,
          filesChanged: 3,
          topFiles: ['scripts/update.mjs', 'README.md'],
        },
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

  const activeRepos = Array.isArray(repos)
    ? repos.filter((r) => !r.archived)
    : [];

  // Sort most recently pushed first (include profile repo or non-forks cleanly)
  const recentCandidates = [...activeRepos]
    .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
    .slice(0, MAX_RECENT);

  // Fetch exact latest commit + changed files for every recent repo in parallel
  const commits = await Promise.all(
    recentCandidates.map((r) => fetchLatestCommit(USERNAME, r.name)),
  );
  const commitByName = new Map();
  recentCandidates.forEach((r, i) => {
    commitByName.set(r.name, commits[i]);
  });

  const enrichedRepos = activeRepos.map((repo) => ({
    ...repo,
    latestCommit: commitByName.get(repo.name) || null,
  }));

  const days = contrib?.contributions ?? [];
  const contributionsTotal =
    contrib?.total?.lastYear ?? days.reduce((sum, d) => sum + (d.count ?? 0), 0);
  const currentStreak = computeCurrentStreak(days);

  return {
    user,
    repos: enrichedRepos,
    contributionsTotal,
    currentStreak,
  };
}

function buildDynamicMarqueeTerms(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) || 0) + 3);
    }
    if (Array.isArray(repo.topics)) {
      for (const topic of repo.topics) {
        const label = String(topic).trim();
        if (label) counts.set(label, (counts.get(label) || 0) + 1);
      }
    }
  }
  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const baseline = [
    'Next.js',
    'React',
    'TypeScript',
    'Node.js',
    'Express.js',
    'PostgreSQL',
    'Drizzle ORM',
    'MongoDB',
    'PHP',
    'Docker',
    'CI/CD',
    'Tailwind CSS',
    'Technical SEO',
  ];

  const seen = new Set();
  const merged = [];
  for (const item of [...ranked, ...baseline]) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
    if (merged.length >= 22) break;
  }
  return merged;
}

function renderMarqueeSvg(terms) {
  const line = `${terms.join('   ·   ')}   ·   `;
  // Estimate track width carefully so loop stays seamless across dynamic term lengths
  const estimatedWidth = Math.max(1200, Math.round(line.length * 7.5));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="62" viewBox="0 0 900 62" role="img" aria-label="Dynamic tech stack marquee">
  <defs>
    <clipPath id="railClip"><rect x="1" y="1" width="898" height="60" rx="20" /></clipPath>
    <linearGradient id="railBg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#071022" />
      <stop offset="50%" stop-color="#0e1e3f" />
      <stop offset="100%" stop-color="#071022" />
    </linearGradient>
    <linearGradient id="railGlass" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14" />
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.04" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.08" />
    </linearGradient>
    <linearGradient id="railEdge" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.18" />
      <stop offset="25%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.22" />
      <stop offset="75%" stop-color="#ffffff" stop-opacity="0.38" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.18" />
    </linearGradient>
    <linearGradient id="fadeLeft" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#071022" stop-opacity="1" />
      <stop offset="100%" stop-color="#071022" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="fadeRight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#071022" stop-opacity="0" />
      <stop offset="100%" stop-color="#071022" stop-opacity="1" />
    </linearGradient>
    <style>
      .label {
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif;
        font-size: 13.5px;
        font-weight: 500;
        fill: #e0f2fe;
        letter-spacing: 0.25px;
      }
      @media (prefers-reduced-motion: reduce) {
        .track { transform: translateX(0) !important; }
      }
    </style>
  </defs>
  <g clip-path="url(#railClip)">
    <rect width="900" height="62" fill="url(#railBg)" />
    <rect width="900" height="62" fill="url(#railGlass)" />
    <g class="track">
      <text x="0" y="36" class="label" xml:space="preserve">${escXml(line)}</text>
      <text x="${estimatedWidth}" y="36" class="label" xml:space="preserve">${escXml(line)}</text>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="-${estimatedWidth} 0" dur="34s" repeatCount="indefinite" />
    </g>
    <rect x="0" y="0" width="76" height="62" fill="url(#fadeLeft)" />
    <rect x="824" y="0" width="76" height="62" fill="url(#fadeRight)" />
  </g>
  <rect x="1" y="1" width="898" height="60" rx="20" fill="none" stroke="url(#railEdge)" stroke-width="1.25" />
</svg>
`;
}

function wrapLines(text, maxChars = 34, maxLines = 3) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return ['Active repository on GitHub.'];
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(words.indexOf(word)).join(' ');
        lines.push(truncate(rest, maxChars));
        return lines;
      }
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function renderTopProjectsSvg(topRepos) {
  const glowIds = ['g1', 'g2', 'g3'];
  const accentColors = ['#7dd3fc', '#a5b4fc', '#93c5fd'];

  const cards = topRepos.slice(0, MAX_TOP).map((repo, idx) => {
    const x = 18 + idx * 293;
    const descLines = wrapLines(repo.description || 'Open-source repository on GitHub.', 33, 3);
    const descSvg = descLines
      .map(
        (line, lIdx) =>
          `      <text x="22" y="${116 + lIdx * 18}" class="sans" font-size="12" fill="#cbd5e1">${escXml(line)}</text>`,
      )
      .join('\n');
    const lang = escXml(repo.language || 'Code');
    const statsLine = escXml(
      `${lang} · ★ ${repo.stargazers_count ?? 0} · ⑂ ${repo.forks_count ?? 0} · ${relativeDate(repo.pushed_at)}`,
    );

    return `    <g transform="translate(${x}, 20)">
      <rect width="278" height="220" rx="20" fill="url(#${glowIds[idx % 3]})" />
      <rect width="278" height="220" rx="20" fill="url(#cardGlass)" stroke="url(#cardStroke)" stroke-width="1.2" />
      <text x="22" y="38" class="mono" font-size="10.5" fill="${accentColors[idx % 3]}">0${idx + 1} · TOP STARRED</text>
      <text x="22" y="70" class="sans" font-size="19" font-weight="700" fill="#ffffff">${escXml(truncate(repo.name, 20))}</text>
      <text x="22" y="90" class="mono" font-size="11" fill="#bae6fd">${escXml(relativeDate(repo.pushed_at))}</text>
${descSvg}
      <line x1="22" y1="178" x2="256" y2="178" stroke="#ffffff" stroke-opacity="0.12" />
      <text x="22" y="199" class="mono" font-size="10.5" fill="${accentColors[idx % 3]}">${statsLine}</text>
    </g>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="260" viewBox="0 0 900 260" role="img" aria-label="Dynamic top projects showcase">
  <defs>
    <clipPath id="tpClip"><rect x="0" y="0" width="900" height="260" rx="24" /></clipPath>
    <linearGradient id="tpBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050a16" />
      <stop offset="100%" stop-color="#09152e" />
    </linearGradient>
    <radialGradient id="g1" cx="20%" cy="10%" r="70%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34" />
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="g2" cx="20%" cy="10%" r="70%">
      <stop offset="0%" stop-color="#818cf8" stop-opacity="0.36" />
      <stop offset="100%" stop-color="#818cf8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="g3" cx="20%" cy="10%" r="70%">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#60a5fa" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="cardGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="cardStroke" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48" />
      <stop offset="55%" stop-color="#bae6fd" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.32" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#tpClip)">
    <rect width="900" height="260" fill="url(#tpBg)" />
${cards}
  </g>
</svg>
`;
}

function renderRecentReposSvg(repos) {
  const items = repos.slice(0, MAX_RECENT);
  const positions = [
    { x: 18, y: 18 },
    { x: 458, y: 18 },
    { x: 18, y: 140 },
    { x: 458, y: 140 },
  ];

  const cards = items
    .map((repo, idx) => {
      const pos = positions[idx];
      const name = escXml(truncate(repo.name, 24));
      const lang = escXml(repo.language || 'Code');
      const commit = repo.latestCommit;
      const commitMsg = escXml(
        truncate(commit?.message || repo.description || 'Latest push synced from GitHub.', 52),
      );
      const changedFiles = commit?.topFiles?.length
        ? truncate(
            commit.filesChanged > commit.topFiles.length
              ? `${commit.topFiles.join(', ')} +${commit.filesChanged - commit.topFiles.length} more`
              : commit.topFiles.join(', '),
            38,
          )
        : 'repository files';
      const diffStats = commit
        ? `+${commit.additions} / -${commit.deletions} · ${commit.sha} · ${relativeDate(commit.date || repo.pushed_at)}`
        : `pushed ${relativeDate(repo.pushed_at)}`;

      return `    <g transform="translate(${pos.x}, ${pos.y})">
      <rect width="424" height="108" rx="16" fill="url(#rrCard)" stroke="url(#rrEdge)" stroke-width="1.15" />
      <text x="20" y="30" class="sans" font-size="15.5" font-weight="600" fill="#ffffff">${name}</text>
      <text x="404" y="29" text-anchor="end" class="mono" font-size="11" fill="#7dd3fc">${lang}</text>
      <text x="20" y="54" class="sans" font-size="12" fill="#e2e8f0">${commitMsg}</text>
      <text x="20" y="76" class="mono" font-size="10.5" fill="#93c5fd">${escXml(changedFiles)}</text>
      <text x="20" y="94" class="mono" font-size="10.5" fill="#94a3b8">${escXml(diffStats)}</text>
    </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="266" viewBox="0 0 900 266" role="img" aria-label="Recently updated code and commits">
  <defs>
    <clipPath id="rrClip"><rect x="0" y="0" width="900" height="266" rx="24" /></clipPath>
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
    <rect width="900" height="266" fill="url(#rrBg)" />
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="128" viewBox="0 0 900 128" role="img" aria-label="Dynamic developer metrics summary">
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

  const nonForks = data.repos.filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase());
  const topPool = nonForks.length >= MAX_TOP ? nonForks : data.repos;
  const topRepos = [...topPool]
    .sort(
      (a, b) =>
        (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0) ||
        (b.forks_count ?? 0) - (a.forks_count ?? 0) ||
        new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
    )
    .slice(0, MAX_TOP);

  const recentRepos = [...data.repos]
    .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
    .slice(0, MAX_RECENT);

  const marqueeTerms = buildDynamicMarqueeTerms(data.repos);
  const marqueeSvg = renderMarqueeSvg(marqueeTerms);
  const topSvg = renderTopProjectsSvg(topRepos);
  const recentSvg = renderRecentReposSvg(recentRepos);
  const statsSvg = renderStatsSvg({
    publicRepos,
    totalStars,
    contributionsTotal: data.contributionsTotal,
    currentStreak: data.currentStreak,
  });

  const topLinksMd = topRepos
    .map((repo) => {
      const liveUrl =
        repo.homepage && String(repo.homepage).trim()
          ? String(repo.homepage).startsWith('http')
            ? String(repo.homepage).trim()
            : `https://${String(repo.homepage).trim()}`
          : null;
      const livePart = liveUrl ? `<a href="${escXml(liveUrl)}">Live</a> · ` : '';
      return `<b>${escXml(repo.name)}</b> — ${livePart}<a href="${escXml(repo.html_url)}">Code</a>`;
    })
    .join(' &nbsp;&nbsp;|&nbsp;&nbsp; ');

  const recentTableRows = recentRepos
    .map((r) => {
      const c = r.latestCommit;
      const fileLabel = c?.topFiles?.length ? c.topFiles.join(', ') : '—';
      const commitCell = c
        ? `<a href="${escXml(c.url)}"><code>${escXml(c.sha)}</code></a> ${escXml(truncate(c.message, 46))}`
        : `pushed ${escXml(relativeDate(r.pushed_at))}`;
      const diffCell = c ? `<code>+${c.additions} / -${c.deletions}</code>` : '—';
      return `| <a href="${escXml(r.html_url)}"><b>${escXml(r.name)}</b></a> | ${commitCell} | <code>${escXml(truncate(fileLabel, 34))}</code> | ${diffCell} |`;
    })
    .join('\n');

  const recentMd = `| Repository | Latest Update | Files Changed | Diff |
| :--- | :--- | :--- | :--- |
${recentTableRows}`;

  const statsSummaryMd = `<sub><b>${publicRepos}</b> public repos · <b>${totalStars}</b> stars earned · <b>${data.contributionsTotal}</b> contributions (last year) · <b>${data.currentStreak}d</b> current streak</sub>`;

  const syncedAt = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  const updatedMd = `<sub>Auto-synced on every push & hourly via GitHub Actions · Last sync: <b>${syncedAt}</b></sub>`;

  if (DRY_RUN) {
    console.log('[dry-run] Dynamic sync succeeded:');
    console.log(`  - publicRepos=${publicRepos}, totalStars=${totalStars}, contributions=${data.contributionsTotal}, streak=${data.currentStreak}`);
    console.log(`  - marquee terms (${marqueeTerms.length}): ${marqueeTerms.slice(0, 8).join(', ')}…`);
    console.log(`  - top: ${topRepos.map((r) => r.name).join(', ')}`);
    console.log(`  - recent commits: ${recentRepos.map((r) => `${r.name}@${r.latestCommit?.sha || 'none'} (${r.latestCommit?.topFiles?.join(',') || '-'})`).join(' | ')}`);
    return;
  }

  await mkdir(resolve(ROOT, 'assets'), { recursive: true });
  await writeFile(resolve(ROOT, 'assets/marquee.svg'), marqueeSvg, 'utf8');
  await writeFile(resolve(ROOT, 'assets/top-projects.svg'), topSvg, 'utf8');
  await writeFile(resolve(ROOT, 'assets/recent-repos.svg'), recentSvg, 'utf8');
  await writeFile(resolve(ROOT, 'assets/stats.svg'), statsSvg, 'utf8');

  const readmePath = resolve(ROOT, 'README.md');
  let readme = await readFile(readmePath, 'utf8');
  readme = replaceBlock(readme, 'TOP', topLinksMd);
  readme = replaceBlock(readme, 'RECENT', recentMd);
  readme = replaceBlock(readme, 'STATS', statsSummaryMd);
  readme = replaceBlock(readme, 'UPDATED', updatedMd);
  await writeFile(readmePath, readme, 'utf8');
  console.log(`Synced all dynamic SVGs and README.md (${syncedAt}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
