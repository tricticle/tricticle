import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Moon, RefreshCw, Sun } from 'lucide-react';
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
  svgToDataUri,
  type ActivityMilestones,
  type ContributionDay,
  type LanguageItem,
  type SvgRepo,
  type ThemeMode,
} from '../scripts/svgRenderers.mjs';
import {
  INITIAL_LINKS,
  KIT_ASSET_PAIRS,
  NOTIFY_WORKFLOW_RAW,
  PAIR_MAP,
  README_RAW,
  SOCIAL_BADGES,
  SVG_RENDERERS_RAW,
  UPDATE_SCRIPT_RAW,
  USERNAME,
  WORKFLOW_RAW,
  type AssetPairKey,
} from './kitFiles';

type ViewTab = 'preview' | 'markdown' | 'assets' | 'automation';
type AutomationFile = 'script' | 'renderers' | 'workflow' | 'notify';

interface ThemeBundle {
  dark: Record<AssetPairKey, string>;
  light: Record<AssetPairKey, string>;
}

interface LiveSnapshot {
  syncedAt: string;
  svgs: ThemeBundle;
  svgUrls: ThemeBundle;
  topLinks: Array<{ href: string; label: string }>;
  recentLinks: Array<{ href: string; label: string }>;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function computeStreaks(days: ContributionDay[]): { current: number; longest: number } {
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

function computeMilestones(days: ContributionDay[], longestStreak: number): ActivityMilestones {
  const total90 = days.slice(-90).reduce((sum, d) => sum + (d.count ?? 0), 0);
  const weekdayTotals = new Array<number>(7).fill(0);
  const monthTotals = new Map<string, number>();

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

  return { total90, longestStreak, bestDay, busiestMonth };
}

function aggregateLanguages(langMaps: Array<Record<string, number>>): LanguageItem[] {
  const totals = new Map<string, number>();
  for (const map of langMaps) {
    for (const [name, bytes] of Object.entries(map)) {
      const value = Number(bytes) || 0;
      if (value > 0) totals.set(name, (totals.get(name) || 0) + value);
    }
  }
  const grandTotal = [...totals.values()].reduce((sum, v) => sum + v, 0);
  if (grandTotal <= 0) return [];

  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Math.round((bytes / grandTotal) * 1000) / 10,
      color: LANGUAGE_COLORS[name] || '#64748b',
    }));
}

function SocialBadge({
  label,
  href,
  logo,
  color,
}: {
  label: string;
  href: string;
  logo: string;
  color: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center rounded border border-blue-400/25 bg-[#0b1630] px-2.5 py-1 text-xs font-semibold tracking-wide text-[#e0f2fe] transition-opacity hover:opacity-85"
      >
        {label}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-block transition-opacity hover:opacity-85">
      <img
        src={`https://img.shields.io/badge/${encodeURIComponent(label)}-0b1630?style=for-the-badge&logo=${encodeURIComponent(logo)}&logoColor=${color}`}
        alt={label}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-7 w-auto rounded-[4px]"
      />
    </a>
  );
}

const TOP_KEYS: AssetPairKey[] = ['top1', 'top2', 'top3'];
const RECENT_KEYS: AssetPairKey[] = ['recent1', 'recent2', 'recent3', 'recent4'];

export default function App() {
  const [tab, setTab] = useState<ViewTab>('preview');
  const [githubDark, setGithubDark] = useState(true);
  const [autoFile, setAutoFile] = useState<AutomationFile>('script');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [live, setLive] = useState<LiveSnapshot | null>(null);

  const mode: ThemeMode = githubDark ? 'dark' : 'light';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', githubDark);
  }, [githubDark]);

  const syncLive = useCallback(async () => {
    setSyncing(true);
    setSyncError(null);
    try {
      const [userRes, reposRes, contribRes] = await Promise.all([
        fetch(`https://api.github.com/users/${USERNAME}`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`).catch(() => null),
      ]);

      if (!reposRes.ok) {
        throw new Error(`GitHub API responded ${reposRes.status}`);
      }

      const user = userRes.ok
        ? ((await userRes.json()) as {
            name?: string | null;
            location?: string | null;
            public_repos?: number;
          })
        : null;
      const allRepos = ((await reposRes.json()) as SvgRepo[]).filter((r) => !r.archived);
      const totalStars = allRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
      const publicRepos = user?.public_repos ?? allRepos.length;

      const nonForks = allRepos.filter(
        (r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase(),
      );
      const topPool = nonForks.length >= 3 ? nonForks : allRepos;
      const topRepos = [...topPool]
        .sort(
          (a, b) =>
            (b.stargazers_count || 0) - (a.stargazers_count || 0) ||
            (b.forks_count || 0) - (a.forks_count || 0) ||
            new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
        )
        .slice(0, 3);

      const recentBase = [...allRepos]
        .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
        .slice(0, 4);

      const [recentRepos, langMaps] = await Promise.all([
        Promise.all(
          recentBase.map(async (repo): Promise<SvgRepo> => {
            try {
              const listRes = await fetch(
                `https://api.github.com/repos/${USERNAME}/${repo.name}/commits?per_page=1`,
                { headers: { Accept: 'application/vnd.github+json' } },
              );
              if (!listRes.ok) return { ...repo, latestCommit: null };
              const list = (await listRes.json()) as Array<{
                sha: string;
                html_url?: string;
                commit?: { message?: string; author?: { date?: string } };
              }>;
              const head = list[0];
              if (!head?.sha) return { ...repo, latestCommit: null };

              const detailRes = await fetch(
                `https://api.github.com/repos/${USERNAME}/${repo.name}/commits/${head.sha}`,
                { headers: { Accept: 'application/vnd.github+json' } },
              );
              const detail = detailRes.ok
                ? ((await detailRes.json()) as {
                    stats?: { additions?: number; deletions?: number };
                    files?: Array<{ filename: string }>;
                  })
                : null;

              const files = detail?.files?.map((f) => f.filename).filter(Boolean) ?? [];
              const firstLine = String(head.commit?.message || 'Update repository')
                .split('\n')[0]
                .trim();

              return {
                ...repo,
                latestCommit: {
                  sha: head.sha.slice(0, 7),
                  message: firstLine,
                  url: head.html_url || `${repo.html_url}/commit/${head.sha}`,
                  date: head.commit?.author?.date || repo.pushed_at,
                  additions: detail?.stats?.additions ?? 0,
                  deletions: detail?.stats?.deletions ?? 0,
                  filesChanged: files.length,
                  topFiles: files.slice(0, 2),
                },
              };
            } catch {
              return { ...repo, latestCommit: null };
            }
          }),
        ),
        Promise.all(
          allRepos.map(async (repo) => {
            try {
              const res = await fetch(
                `https://api.github.com/repos/${USERNAME}/${repo.name}/languages`,
                { headers: { Accept: 'application/vnd.github+json' } },
              );
              return res.ok ? ((await res.json()) as Record<string, number>) : {};
            } catch {
              return {};
            }
          }),
        ),
      ]);

      const languageBreakdown = aggregateLanguages(langMaps);

      let days: ContributionDay[] = [];
      let contributionsTotal = 0;
      let currentStreak = 0;
      let longestStreak = 0;
      if (contribRes && contribRes.ok) {
        const contrib = (await contribRes.json()) as {
          total?: { lastYear?: number };
          contributions?: ContributionDay[];
        };
        days = contrib.contributions ?? [];
        contributionsTotal =
          contrib.total?.lastYear ?? days.reduce((sum, d) => sum + (d.count ?? 0), 0);
        const streaks = computeStreaks(days);
        currentStreak = streaks.current;
        longestStreak = streaks.longest;
      }

      const milestones = computeMilestones(days, longestStreak);
      const syncedAt = formatIst(new Date());
      const marqueeTerms = buildDynamicMarqueeTerms(allRepos, languageBreakdown);
      const topLanguage =
        languageBreakdown[0]?.name ||
        marqueeTerms.find((t) =>
          allRepos.some((r) => r.language && r.language.toLowerCase() === t.toLowerCase()),
        ) ||
        'TypeScript';

      const heroParams = {
        name: user?.name || 'Vighnesh Salvi',
        handle: `@${USERNAME}`,
        location: user?.location || 'Vapi, Gujarat, India',
        publicRepos,
        totalStars,
        contributionsTotal,
        topLanguage,
        latestRepo: recentRepos[0] || null,
      };
      const statsParams = {
        publicRepos,
        totalStars,
        contributionsTotal,
        currentStreak,
      };

      const renderMode = (m: ThemeMode): Record<AssetPairKey, string> => ({
        hero: renderHeroSvg(heroParams, m),
        marquee: renderMarqueeSvg(marqueeTerms, m),
        experience: renderExperienceSvg(syncedAt, m),
        top1: renderTopProjectCardSvg(topRepos[0], 0, m),
        top2: renderTopProjectCardSvg(topRepos[1] || topRepos[0], 1, m),
        top3: renderTopProjectCardSvg(topRepos[2] || topRepos[0], 2, m),
        recent1: renderRecentCardSvg(recentRepos[0], 0, m),
        recent2: renderRecentCardSvg(recentRepos[1] || recentRepos[0], 1, m),
        recent3: renderRecentCardSvg(recentRepos[2] || recentRepos[0], 2, m),
        recent4: renderRecentCardSvg(recentRepos[3] || recentRepos[0], 3, m),
        stats: renderStatsSvg(statsParams, m),
        languages: renderLanguagesSvg(languageBreakdown, m),
        activity: renderActivitySvg(days, milestones, m),
        snake: renderSnakeSvg(days, contributionsTotal, longestStreak, m),
      });

      const dark = renderMode('dark');
      const light = renderMode('light');

      const toUrls = (bundle: Record<AssetPairKey, string>) =>
        Object.fromEntries(
          Object.entries(bundle).map(([k, svg]) => [k, svgToDataUri(svg)]),
        ) as Record<AssetPairKey, string>;

      setLive({
        syncedAt,
        svgs: { dark, light },
        svgUrls: { dark: toUrls(dark), light: toUrls(light) },
        topLinks: topRepos.map((r) => ({ href: r.html_url, label: r.name })),
        recentLinks: recentRepos.map((r) => ({
          href: r.latestCommit?.url || r.html_url,
          label: `${r.name} latest commit`,
        })),
      });
    } catch {
      setSyncError('Live browser sync hit a rate limit; showing the latest generated assets/*.svg files.');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void syncLive();
  }, [syncLive]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const activeSvgUrl = (key: AssetPairKey) => {
    if (live) return live.svgUrls[mode][key];
    return mode === 'dark' ? PAIR_MAP[key].darkUrl : PAIR_MAP[key].lightUrl;
  };

  const activeSvgRaw = (key: AssetPairKey) => {
    if (live) return live.svgs[mode][key];
    return mode === 'dark' ? PAIR_MAP[key].darkRaw : PAIR_MAP[key].lightRaw;
  };

  const activePath = (key: AssetPairKey) =>
    mode === 'dark' ? PAIR_MAP[key].darkPath : PAIR_MAP[key].lightPath;

  const topHref = (idx: number) =>
    live?.topLinks[idx]?.href || INITIAL_LINKS.top[idx] || `https://github.com/${USERNAME}`;
  const topLabel = (idx: number) => live?.topLinks[idx]?.label || `Top project #${idx + 1}`;
  const recentHref = (idx: number) =>
    live?.recentLinks[idx]?.href || INITIAL_LINKS.recent[idx] || `https://github.com/${USERNAME}`;
  const recentLabel = (idx: number) =>
    live?.recentLinks[idx]?.label || `Recent commit #${idx + 1}`;

  const displaySyncTime = live?.syncedAt || INITIAL_LINKS.syncedAt;

  const activeAutoRaw =
    autoFile === 'script'
      ? UPDATE_SCRIPT_RAW
      : autoFile === 'renderers'
        ? SVG_RENDERERS_RAW
        : autoFile === 'workflow'
          ? WORKFLOW_RAW
          : NOTIFY_WORKFLOW_RAW;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f8fa] text-[#1f2328] transition-colors dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <header className="sticky top-0 z-30 border-b border-[#d0d7de] bg-white/90 backdrop-blur-md dark:border-[#30363d] dark:bg-[#161b22]/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap sm:gap-8 sm:px-6">
          <button
            type="button"
            onClick={() => setTab('preview')}
            className="font-display order-1 shrink-0 cursor-pointer whitespace-nowrap text-lg font-bold tracking-tight text-[#1f2328] dark:text-white"
          >
            tricticle
          </button>

          <nav
            aria-label="README preview sections"
            className="order-3 flex w-full items-center justify-between gap-3 border-t border-[#d0d7de]/70 pt-2 text-[13px] font-medium dark:border-[#30363d]/70 sm:order-2 sm:w-auto sm:justify-center sm:gap-6 sm:border-t-0 sm:pt-0 sm:text-sm"
          >
            {(
              [
                { id: 'preview', label: 'Preview' },
                { id: 'markdown', label: 'Markdown' },
                { id: 'assets', label: 'Assets' },
                { id: 'automation', label: 'Automation' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-1 transition-colors ${
                  tab === item.id
                    ? 'border-[#2563eb] text-[#1f2328] dark:border-[#60a5fa] dark:text-white'
                    : 'border-transparent text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="order-2 shrink-0 sm:order-3">
            <a
              href={`https://github.com/${USERNAME}/${USERNAME}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1d4ed8] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1e40af] sm:px-4"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[#656d76] dark:text-[#8b949e]">
            {live
              ? `Live regenerated · ${live.syncedAt}`
              : displaySyncTime
                ? `Synced from assets/*.svg · ${displaySyncTime}`
                : 'Synced from assets/*.svg'}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void syncLive()}
              disabled={syncing}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#f3f4f6] disabled:opacity-60 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Regenerating…' : 'Sync & Regenerate'}</span>
            </button>

            <div className="inline-flex items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#eaeef2] p-0.5 dark:border-[#30363d] dark:bg-[#161b22]">
              <button
                type="button"
                onClick={() => setGithubDark(true)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  githubDark
                    ? 'bg-[#0d1117] text-white shadow-sm'
                    : 'text-[#656d76] hover:text-[#1f2328]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setGithubDark(false)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  !githubDark
                    ? 'bg-white text-[#1f2328] shadow-sm'
                    : 'text-[#8b949e] hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </button>
            </div>
          </div>
        </div>

        {syncError && (
          <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
            {syncError}
          </p>
        )}

        {tab === 'preview' && (
          <article className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="flex items-center justify-between gap-2 border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-xs text-[#656d76] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
              <span className="font-mono-code font-medium text-[#1f2328] dark:text-[#e6edf3]">
                {USERNAME} / README.md
              </span>
              <span>14 dual-theme SVG pairs</span>
            </div>

            <div className="space-y-6 p-4 sm:space-y-7 sm:p-8">
              <div className="space-y-3">
                <img
                  src={activeSvgUrl('hero')}
                  alt="Vighnesh Salvi — Full Stack Web Developer"
                  className="block w-full rounded-[22px]"
                />
                <img
                  src={activeSvgUrl('marquee')}
                  alt="Dynamic technical stack marquee"
                  className="block w-full rounded-[18px]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {SOCIAL_BADGES.map((badge) => (
                  <SocialBadge
                    key={badge.label}
                    label={badge.label}
                    href={badge.href}
                    logo={badge.logo}
                    color={badge.color}
                  />
                ))}
              </div>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">About</h2>
                <p className="text-[15px] leading-7 text-[#1f2328] dark:text-[#c9d1d9]">
                  Full stack web developer based in <strong>Vapi, Gujarat, India</strong>. I build
                  reliable, fast, and secure web applications across{' '}
                  <strong>
                    Next.js, React, Node.js, PostgreSQL (Neon), MongoDB, PHP, and Docker
                  </strong>
                  . Previously shipped <strong>36+ production websites</strong> at Softweb and
                  engineered the server-authoritative{' '}
                  <strong>VELoop Rewards / Apple Worm Adventure</strong> platform.
                </p>
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Experience &amp; Education
                </h2>
                <img
                  src={activeSvgUrl('experience')}
                  alt="Experience at VELoop Rewards and Softweb, BCA at VNSGU, and Certifications"
                  className="block w-full rounded-[22px]"
                />
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Top Projects
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {TOP_KEYS.map((key, idx) => (
                    <a
                      key={key}
                      href={topHref(idx)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${topLabel(idx)} on GitHub`}
                      className="block transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <img
                        src={activeSvgUrl(key)}
                        alt={topLabel(idx)}
                        className="block w-full rounded-[22px]"
                      />
                    </a>
                  ))}
                </div>
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Recently Updated Code
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {RECENT_KEYS.map((key, idx) => (
                    <a
                      key={key}
                      href={recentHref(idx)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${recentLabel(idx)} on GitHub`}
                      className="block transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <img
                        src={activeSvgUrl(key)}
                        alt={recentLabel(idx)}
                        className="block w-full rounded-[22px]"
                      />
                    </a>
                  ))}
                </div>
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Numbers
                </h2>
                <img
                  src={activeSvgUrl('stats')}
                  alt="Developer numbers summary"
                  className="block w-full rounded-[22px]"
                />
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Languages
                </h2>
                <img
                  src={activeSvgUrl('languages')}
                  alt="Byte-weighted language breakdown across repositories"
                  className="block w-full rounded-[22px]"
                />
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Activity
                </h2>
                <img
                  src={activeSvgUrl('activity')}
                  alt="90-day contribution sparkline and milestones"
                  className="block w-full rounded-[22px]"
                />
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Contribution Snake
                </h2>
                <img
                  src={activeSvgUrl('snake')}
                  alt="GitHub contribution snake"
                  className="block w-full rounded-[22px]"
                />
              </section>

              <p className="pt-2 text-center text-xs text-[#656d76] dark:text-[#8b949e]">
                Auto-synced on every push &amp; hourly via GitHub Actions
                {displaySyncTime ? ` · Last sync: ${displaySyncTime}` : ''}
              </p>
            </div>
          </article>
        )}

        {tab === 'markdown' && (
          <section className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="flex items-center justify-between border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 dark:border-[#30363d] dark:bg-[#161b22]">
              <span className="font-mono-code text-xs font-medium text-[#1f2328] dark:text-[#e6edf3]">
                README.md
              </span>
              <button
                type="button"
                onClick={() => copyText('readme-raw', README_RAW)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#d0d7de] bg-white px-2.5 py-1 text-xs font-medium text-[#1f2328] hover:bg-[#f3f4f6] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
              >
                {copiedKey === 'readme-raw' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Markdown</span>
                  </>
                )}
              </button>
            </div>
            <pre className="font-mono-code overflow-x-auto p-5 text-xs leading-6 text-[#1f2328] dark:text-[#c9d1d9]">
              {README_RAW}
            </pre>
          </section>
        )}

        {tab === 'assets' && (
          <section className="grid grid-cols-1 gap-5">
            {KIT_ASSET_PAIRS.map((asset) => {
              const path = activePath(asset.key);
              const copyId = `${asset.key}-${mode}`;
              return (
                <div
                  key={asset.key}
                  className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 dark:border-[#30363d] dark:bg-[#161b22]">
                    <div className="min-w-0">
                      <span className="font-mono-code text-xs font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                        {path}
                      </span>
                      <span className="ml-2.5 text-xs text-[#656d76] dark:text-[#8b949e]">
                        {asset.dimensions} · {mode} {live ? '· Live' : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(copyId, activeSvgRaw(asset.key))}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#d0d7de] bg-white px-2.5 py-1 text-xs font-medium text-[#1f2328] hover:bg-[#f3f4f6] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
                    >
                      {copiedKey === copyId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy {mode === 'dark' ? 'Dark' : 'Light'} SVG</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="p-4 sm:p-6">
                    <img
                      src={activeSvgUrl(asset.key)}
                      alt={`${asset.title} (${mode})`}
                      className="mx-auto block w-full max-w-[640px] rounded-[20px]"
                    />
                    <p className="mt-3 text-xs text-[#656d76] dark:text-[#8b949e]">
                      {asset.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {tab === 'automation' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#eaeef2] p-0.5 dark:border-[#30363d] dark:bg-[#161b22]">
                {(
                  [
                    { id: 'script', label: 'scripts/update.mjs' },
                    { id: 'renderers', label: 'scripts/svgRenderers.mjs' },
                    { id: 'workflow', label: '.github/workflows/profile.yml' },
                    { id: 'notify', label: 'notify-profile.example.yml' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAutoFile(item.id)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-mono-code text-xs font-medium transition-colors ${
                      autoFile === item.id
                        ? 'bg-white text-[#1f2328] shadow-sm dark:bg-[#0d1117] dark:text-white'
                        : 'text-[#656d76] dark:text-[#8b949e]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => copyText(autoFile, activeAutoRaw)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] hover:bg-[#f3f4f6] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
              >
                {copiedKey === autoFile ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]">
              <pre className="font-mono-code max-h-[68vh] overflow-auto p-5 text-xs leading-6 text-[#1f2328] dark:text-[#c9d1d9]">
                {activeAutoRaw}
              </pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
