#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDynamicMarqueeTerms,
  escXml,
  relativeDate,
  renderExperienceSvg,
  renderHeroSvg,
  renderMarqueeSvg,
  renderRecentReposSvg,
  renderSnakeSvg,
  renderStatsSvg,
  renderTopProjectsSvg,
  truncate,
} from './svgRenderers.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const USERNAME = process.env.GITHUB_USERNAME || 'tricticle';
const DRY_RUN = process.argv.includes('--dry-run');
const MAX_TOP = 3;
const MAX_RECENT = 4;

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
  const days = Array.from({ length: 364 }, (_, idx) => ({
    count: (idx * 7) % 5 === 0 ? 3 : idx % 3 === 0 ? 1 : 0,
    level: (idx * 7) % 5 === 0 ? 3 : idx % 3 === 0 ? 1 : 0,
  }));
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
    ],
    days,
    contributionsTotal: 428,
    currentStreak: 16,
    longestStreak: 29,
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

  const commits = await Promise.all(
    recentCandidates.map((r) => fetchLatestCommit(USERNAME, r.name)),
  );
  const commitByName = new Map();
  recentCandidates.forEach((r, i) => commitByName.set(r.name, commits[i]));

  const enrichedRepos = activeRepos.map((repo) => ({
    ...repo,
    latestCommit: commitByName.get(repo.name) || null,
  }));

  const days = contrib?.contributions ?? [];
  const contributionsTotal =
    contrib?.total?.lastYear ?? days.reduce((sum, d) => sum + (d.count ?? 0), 0);
  const { current, longest } = computeStreaks(days);

  return {
    user,
    repos: enrichedRepos,
    days,
    contributionsTotal,
    currentStreak: current,
    longestStreak: longest,
  };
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
  const syncedAt = `${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC`;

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

  const marqueeTerms = buildDynamicMarqueeTerms(data.repos);
  const topLanguage =
    marqueeTerms.find((t) =>
      data.repos.some((r) => r.language && r.language.toLowerCase() === t.toLowerCase()),
    ) || 'TypeScript';

  const heroSvg = renderHeroSvg({
    name: data.user?.name || 'Vighnesh Salvi',
    handle: `@${USERNAME}`,
    location: data.user?.location || 'Vapi, Gujarat, India',
    publicRepos,
    totalStars,
    contributionsTotal: data.contributionsTotal,
    topLanguage,
    latestRepo: recentRepos[0] || null,
  });
  const marqueeSvg = renderMarqueeSvg(marqueeTerms);
  const experienceSvg = renderExperienceSvg(syncedAt);
  const topSvg = renderTopProjectsSvg(topRepos);
  const recentSvg = renderRecentReposSvg(recentRepos);
  const statsSvg = renderStatsSvg({
    publicRepos,
    totalStars,
    contributionsTotal: data.contributionsTotal,
    currentStreak: data.currentStreak,
  });
  const snakeDarkSvg = renderSnakeSvg(
    data.days,
    data.contributionsTotal,
    data.longestStreak,
    'dark',
  );
  const snakeLightSvg = renderSnakeSvg(
    data.days,
    data.contributionsTotal,
    data.longestStreak,
    'light',
  );

  if (DRY_RUN) {
    console.log('[dry-run] Regenerated all 8 dynamic SVGs:');
    console.log(`  - hero, marquee (${marqueeTerms.length} terms), experience, top (${topRepos.map((r) => r.name).join(', ')}), recent (${recentRepos.map((r) => `${r.name}@${r.latestCommit?.sha || '-'}`).join(', ')}), stats, snake-dark, snake-light`);
    return;
  }

  await mkdir(resolve(ROOT, 'assets'), { recursive: true });
  await Promise.all([
    writeFile(resolve(ROOT, 'assets/hero.svg'), heroSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/marquee.svg'), marqueeSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/experience.svg'), experienceSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/top-projects.svg'), topSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/recent-repos.svg'), recentSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/stats.svg'), statsSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/snake-dark.svg'), snakeDarkSvg, 'utf8'),
    writeFile(resolve(ROOT, 'assets/snake-light.svg'), snakeLightSvg, 'utf8'),
  ]);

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
  const updatedMd = `<sub>Auto-synced on every push & hourly via GitHub Actions · Last sync: <b>${syncedAt}</b></sub>`;

  const readmePath = resolve(ROOT, 'README.md');
  let readme = await readFile(readmePath, 'utf8');
  readme = replaceBlock(readme, 'TOP', topLinksMd);
  readme = replaceBlock(readme, 'RECENT', recentMd);
  readme = replaceBlock(readme, 'STATS', statsSummaryMd);
  readme = replaceBlock(readme, 'UPDATED', updatedMd);
  await writeFile(readmePath, readme, 'utf8');

  console.log(`Regenerated all 8 dynamic SVGs and README.md (${syncedAt}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
