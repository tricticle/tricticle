#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LANGUAGE_COLORS,
  buildDynamicMarqueeTerms,
  formatIst,
  renderActivitySvg,
  renderExperienceSvg,
  renderHeroSvg,
  renderLanguagesSvg,
  renderMarqueeSvg,
  renderRecentCardSvg,
  renderSnakeSvg,
  renderStatsSvg,
  renderTopProjectCardSvg,
} from './svgRenderers.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const USERNAME = process.env.GITHUB_USERNAME || 'tricticle';
const DRY_RUN = process.argv.includes('--dry-run');
const MAX_TOP = 3;
const MAX_RECENT = 4;
const MAX_LANGUAGES = 6;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function computeStreaks(days = []) {
  let longest = 0;
  let running = 0;
  for (const d of days) {
    if ((d.count ?? 0) > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && (days[i].count ?? 0) === 0) i -= 1;
  while (i >= 0 && (days[i].count ?? 0) > 0) {
    current += 1;
    i -= 1;
  }
  return { current, longest };
}

function computeMilestones(days = [], longestStreak = 0) {
  const recent90 = days.slice(-90);
  const total90 = recent90.reduce((sum, d) => sum + (d.count ?? 0), 0);

  const weekdayTotals = new Array(7).fill(0);
  const monthTotals = new Map();

  for (const d of days) {
    const count = d.count ?? 0;
    if (!d.date || count <= 0) continue;
    const parsed = new Date(`${d.date}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) continue;
    weekdayTotals[parsed.getUTCDay()] += count;
    const key = `${parsed.getUTCFullYear()}-${String(parsed.getUTCMonth() + 1).padStart(2, '0')}`;
    monthTotals.set(key, (monthTotals.get(key) || 0) + count);
  }

  let bestDay = '—';
  let bestDayScore = 0;
  weekdayTotals.forEach((score, idx) => {
    if (score > bestDayScore) {
      bestDayScore = score;
      bestDay = WEEKDAYS[idx];
    }
  });

  let busiestMonth = '—';
  let bestMonthScore = 0;
  for (const [key, score] of monthTotals.entries()) {
    if (score > bestMonthScore) {
      bestMonthScore = score;
      const [yr, mo] = key.split('-').map(Number);
      busiestMonth = `${MONTHS[(mo - 1 + 12) % 12]} '${String(yr).slice(-2)}`;
    }
  }

  return {
    total90,
    longestStreak,
    bestDay,
    busiestMonth,
  };
}

function aggregateLanguages(langMaps = []) {
  const totals = new Map();
  for (const map of langMaps) {
    if (!map || typeof map !== 'object') continue;
    for (const [name, bytes] of Object.entries(map)) {
      const value = Number(bytes) || 0;
      if (value > 0) {
        totals.set(name, (totals.get(name) || 0) + value);
      }
    }
  }

  const grandTotal = [...totals.values()].reduce((sum, v) => sum + v, 0);
  if (grandTotal <= 0) return [];

  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_LANGUAGES)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Math.round((bytes / grandTotal) * 1000) / 10,
      color: LANGUAGE_COLORS[name] || '#64748b',
    }));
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
  const days = Array.from({ length: 364 }, (_, idx) => {
    const d = new Date(now - (363 - idx) * 86_400_000);
    const count = (idx * 7) % 5 === 0 ? 4 : idx % 3 === 0 ? 2 : 0;
    const level = count === 0 ? 0 : count >= 4 ? 3 : 2;
    return {
      date: d.toISOString().slice(0, 10),
      count,
      level,
    };
  });
  const { current, longest } = computeStreaks(days);

  return {
    user: { name: 'Vighnesh Salvi', public_repos: 24, location: 'Vapi, Gujarat, India' },
    repos: [
      {
        name: 'veloop_APPLE_WORM',
        description: 'Server-authoritative 55-level puzzle game & rewarded-ad economy.',
        html_url: `https://github.com/${USERNAME}/veloop_APPLE_WORM`,
        homepage: 'https://veloopappleworm.vercel.app',
        language: 'TypeScript',
        topics: ['nextjs', 'drizzle-orm', 'postgresql'],
        stargazers_count: 14,
        forks_count: 3,
        pushed_at: new Date(now - 2 * 3_600_000).toISOString(),
        fork: false,
        archived: false,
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
        description: '35+ instant developer, SEO & network tools in Docker.',
        html_url: `https://github.com/${USERNAME}/developer_tools`,
        homepage: 'https://developer-toolz.onrender.com',
        language: 'PHP',
        topics: ['seo', 'docker', 'ci-cd'],
        stargazers_count: 22,
        forks_count: 6,
        pushed_at: new Date(now - 28 * 3_600_000).toISOString(),
        fork: false,
        archived: false,
        latestCommit: {
          sha: '4d92e0b',
          message: 'fix(dns): handle IPv6 AAAA lookup timeouts',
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
        description: 'Full-stack microblogging clone with Auth0 & admin panel.',
        html_url: `https://github.com/${USERNAME}/neXTwi`,
        homepage: 'https://nextwi.vercel.app',
        language: 'JavaScript',
        topics: ['react', 'express', 'mongodb'],
        stargazers_count: 19,
        forks_count: 5,
        pushed_at: new Date(now - 5 * 86_400_000).toISOString(),
        fork: false,
        archived: false,
        latestCommit: {
          sha: 'c17b4e9',
          message: 'perf(api): paginate admin moderation feed',
          url: `https://github.com/${USERNAME}/neXTwi/commit/c17b4e9`,
          date: new Date(now - 5 * 86_400_000).toISOString(),
          additions: 41,
          deletions: 17,
          filesChanged: 2,
          topFiles: ['api/admin/posts.js', 'src/pages/Admin.jsx'],
        },
      },
      {
        name: 'tricticle',
        description: 'Dynamic iOS 27 Liquid Glass GitHub profile README kit.',
        html_url: `https://github.com/${USERNAME}/tricticle`,
        homepage: null,
        language: 'JavaScript',
        topics: ['github-profile', 'svg'],
        stargazers_count: 4,
        forks_count: 0,
        pushed_at: new Date(now - 45 * 60_000).toISOString(),
        fork: false,
        archived: false,
        latestCommit: {
          sha: 'e2f90ab',
          message: 'feat: dual-theme responsive liquid glass SVGs',
          url: `https://github.com/${USERNAME}/tricticle/commit/e2f90ab`,
          date: new Date(now - 45 * 60_000).toISOString(),
          additions: 142,
          deletions: 38,
          filesChanged: 4,
          topFiles: ['scripts/svgRenderers.mjs', 'README.md'],
        },
      },
    ],
    languageBreakdown: [
      { name: 'TypeScript', bytes: 142000, percent: 38.5, color: LANGUAGE_COLORS.TypeScript },
      { name: 'JavaScript', bytes: 108000, percent: 29.3, color: LANGUAGE_COLORS.JavaScript },
      { name: 'PHP', bytes: 58000, percent: 15.7, color: LANGUAGE_COLORS.PHP },
      { name: 'CSS', bytes: 32000, percent: 8.7, color: LANGUAGE_COLORS.CSS },
      { name: 'HTML', bytes: 21000, percent: 5.7, color: LANGUAGE_COLORS.HTML },
      { name: 'Dockerfile', bytes: 7800, percent: 2.1, color: LANGUAGE_COLORS.Dockerfile },
    ],
    days,
    contributionsTotal: days.reduce((sum, d) => sum + d.count, 0),
    currentStreak: current,
    longestStreak: longest,
    milestones: computeMilestones(days, longest),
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
  const recentCandidates = [...activeRepos]
    .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
    .slice(0, MAX_RECENT);

  const [commits, langMaps] = await Promise.all([
    Promise.all(recentCandidates.map((r) => fetchLatestCommit(USERNAME, r.name))),
    Promise.all(
      activeRepos.map((r) =>
        fetchJson(`https://api.github.com/repos/${USERNAME}/${r.name}/languages`).catch(() => ({})),
      ),
    ),
  ]);

  const commitByName = new Map();
  recentCandidates.forEach((r, i) => commitByName.set(r.name, commits[i]));

  const enrichedRepos = activeRepos.map((repo) => ({
    ...repo,
    latestCommit: commitByName.get(repo.name) || null,
  }));

  const languageBreakdown = aggregateLanguages(langMaps);
  const days = contrib?.contributions ?? [];
  const contributionsTotal =
    contrib?.total?.lastYear ?? days.reduce((sum, d) => sum + (d.count ?? 0), 0);
  const { current, longest } = computeStreaks(days);
  const milestones = computeMilestones(days, longest);

  return {
    user,
    repos: enrichedRepos,
    languageBreakdown,
    days,
    contributionsTotal,
    currentStreak: current,
    longestStreak: longest,
    milestones,
  };
}

function replaceBlock(markdown, marker, content) {
  const start = `<!--${marker}:START-->`;
  const end = `<!--${marker}:END-->`;
  const pattern = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!pattern.test(markdown)) return markdown;
  return markdown.replace(pattern, `${start}\n${content}\n${end}`);
}

function escapeAttr(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function pictureLink({ href, darkSrc, lightSrc, alt, width }) {
  return `<a href="${escapeAttr(href)}"><picture><source media="(prefers-color-scheme: dark)" srcset="${darkSrc}" /><source media="(prefers-color-scheme: light)" srcset="${lightSrc}" /><img alt="${escapeAttr(alt)}" src="${darkSrc}" width="${width}" /></picture></a>`;
}

async function main() {
  const data = await loadData();
  const totalStars = data.repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);
  const publicRepos = data.user?.public_repos ?? data.repos.length;
  const syncedAt = formatIst(new Date());

  const nonForks = data.repos.filter(
    (r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase(),
  );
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

  const marqueeTerms = buildDynamicMarqueeTerms(data.repos, data.languageBreakdown);
  const topLanguage =
    data.languageBreakdown[0]?.name ||
    marqueeTerms.find((t) =>
      data.repos.some((r) => r.language && r.language.toLowerCase() === t.toLowerCase()),
    ) ||
    'TypeScript';

  const heroParams = {
    name: data.user?.name || 'Vighnesh Salvi',
    handle: `@${USERNAME}`,
    location: data.user?.location || 'Vapi, Gujarat, India',
    publicRepos,
    totalStars,
    contributionsTotal: data.contributionsTotal,
    topLanguage,
    latestRepo: recentRepos[0] || null,
  };

  const statsParams = {
    publicRepos,
    totalStars,
    contributionsTotal: data.contributionsTotal,
    currentStreak: data.currentStreak,
  };

  const files = new Map();
  for (const mode of ['dark', 'light']) {
    files.set(`hero-${mode}.svg`, renderHeroSvg(heroParams, mode));
    files.set(`marquee-${mode}.svg`, renderMarqueeSvg(marqueeTerms, mode));
    files.set(`experience-${mode}.svg`, renderExperienceSvg(syncedAt, mode));
    files.set(`stats-${mode}.svg`, renderStatsSvg(statsParams, mode));
    files.set(`languages-${mode}.svg`, renderLanguagesSvg(data.languageBreakdown, mode));
    files.set(`activity-${mode}.svg`, renderActivitySvg(data.days, data.milestones, mode));
    files.set(
      `snake-${mode}.svg`,
      renderSnakeSvg(data.days, data.contributionsTotal, data.longestStreak, mode),
    );

    topRepos.forEach((repo, idx) => {
      files.set(`top-${idx + 1}-${mode}.svg`, renderTopProjectCardSvg(repo, idx, mode));
    });
    recentRepos.forEach((repo, idx) => {
      files.set(`recent-${idx + 1}-${mode}.svg`, renderRecentCardSvg(repo, idx, mode));
    });
  }

  if (DRY_RUN) {
    console.log(`[dry-run] Generated ${files.size} dual-theme SVGs (${syncedAt}):`);
    console.log(`  Top: ${topRepos.map((r) => r.name).join(', ')}`);
    console.log(
      `  Recent: ${recentRepos.map((r) => `${r.name}@${r.latestCommit?.sha || '-'}`).join(', ')}`,
    );
    console.log(
      `  Languages: ${data.languageBreakdown.map((l) => `${l.name} ${l.percent}%`).join(', ')}`,
    );
    console.log(
      `  Milestones: 90d=${data.milestones.total90}, longest=${data.milestones.longestStreak}d, best=${data.milestones.bestDay}, busiest=${data.milestones.busiestMonth}`,
    );
    return;
  }

  await mkdir(resolve(ROOT, 'assets'), { recursive: true });
  await Promise.all(
    [...files.entries()].map(([filename, svg]) =>
      writeFile(resolve(ROOT, 'assets', filename), svg, 'utf8'),
    ),
  );

  const topMd = topRepos
    .map((repo, idx) =>
      pictureLink({
        href: repo.html_url,
        darkSrc: `assets/top-${idx + 1}-dark.svg`,
        lightSrc: `assets/top-${idx + 1}-light.svg`,
        alt: `${repo.name} — ${repo.stargazers_count} stars`,
        width: 280,
      }),
    )
    .join(' ');

  const recentRow1 = recentRepos
    .slice(0, 2)
    .map((repo, idx) =>
      pictureLink({
        href: repo.latestCommit?.url || repo.html_url,
        darkSrc: `assets/recent-${idx + 1}-dark.svg`,
        lightSrc: `assets/recent-${idx + 1}-light.svg`,
        alt: `${repo.name} latest commit`,
        width: 400,
      }),
    )
    .join(' ');

  const recentRow2 = recentRepos
    .slice(2, 4)
    .map((repo, idx) =>
      pictureLink({
        href: repo.latestCommit?.url || repo.html_url,
        darkSrc: `assets/recent-${idx + 3}-dark.svg`,
        lightSrc: `assets/recent-${idx + 3}-light.svg`,
        alt: `${repo.name} latest commit`,
        width: 400,
      }),
    )
    .join(' ');

  const recentMd = recentRow2 ? `${recentRow1}\n${recentRow2}` : recentRow1;
  const updatedMd = `<sub>Auto-synced on every push &amp; hourly via GitHub Actions · Last sync: <b>${syncedAt}</b></sub>`;

  const readmePath = resolve(ROOT, 'README.md');
  let readme = await readFile(readmePath, 'utf8');
  readme = replaceBlock(readme, 'TOP', topMd);
  readme = replaceBlock(readme, 'RECENT', recentMd);
  readme = replaceBlock(readme, 'UPDATED', updatedMd);
  await writeFile(readmePath, readme, 'utf8');

  console.log(`Regenerated ${files.size} dual-theme SVGs and README.md (${syncedAt}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
