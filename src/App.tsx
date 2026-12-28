import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Moon, RefreshCw, Sun } from 'lucide-react';
import {
  buildDynamicMarqueeTerms,
  renderExperienceSvg,
  renderHeroSvg,
  renderMarqueeSvg,
  renderRecentReposSvg,
  renderSnakeSvg,
  renderStatsSvg,
  renderTopProjectsSvg,
  svgToDataUri,
  type ContributionDay,
  type SvgRepo,
} from '../scripts/svgRenderers.mjs';
import {
  ASSET_URLS,
  KIT_ASSETS,
  NOTIFY_WORKFLOW_RAW,
  README_RAW,
  SOCIAL_BADGES,
  SVG_RENDERERS_RAW,
  UPDATE_SCRIPT_RAW,
  USERNAME,
  WORKFLOW_RAW,
  type AssetKey,
} from './kitFiles';

type ViewTab = 'preview' | 'markdown' | 'assets' | 'automation';
type AutomationFile = 'script' | 'renderers' | 'workflow' | 'notify';

interface LiveSnapshot {
  publicRepos: number;
  totalStars: number;
  contributionsTotal: number;
  currentStreak: number;
  topRepos: SvgRepo[];
  recentRepos: SvgRepo[];
  syncedAt: string;
  svgs: Record<AssetKey, string>;
  svgUrls: Record<AssetKey, string>;
}

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return 'recently';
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

export default function App() {
  const [tab, setTab] = useState<ViewTab>('preview');
  const [githubDark, setGithubDark] = useState(true);
  const [autoFile, setAutoFile] = useState<AutomationFile>('script');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [live, setLive] = useState<LiveSnapshot | null>(null);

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

      const recentRepos: SvgRepo[] = await Promise.all(
        recentBase.map(async (repo) => {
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
      );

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

      const syncedAt = `${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC`;
      const marqueeTerms = buildDynamicMarqueeTerms(allRepos);
      const topLanguage =
        marqueeTerms.find((t) =>
          allRepos.some((r) => r.language && r.language.toLowerCase() === t.toLowerCase()),
        ) || 'TypeScript';

      const svgs: Record<AssetKey, string> = {
        hero: renderHeroSvg({
          name: user?.name || 'Vighnesh Salvi',
          handle: `@${USERNAME}`,
          location: user?.location || 'Vapi, Gujarat, India',
          publicRepos,
          totalStars,
          contributionsTotal,
          topLanguage,
          latestRepo: recentRepos[0] || null,
        }),
        marquee: renderMarqueeSvg(marqueeTerms),
        experience: renderExperienceSvg(syncedAt),
        topProjects: renderTopProjectsSvg(topRepos),
        recentRepos: renderRecentReposSvg(recentRepos),
        stats: renderStatsSvg({
          publicRepos,
          totalStars,
          contributionsTotal,
          currentStreak,
        }),
        snakeDark: renderSnakeSvg(days, contributionsTotal, longestStreak, 'dark'),
        snakeLight: renderSnakeSvg(days, contributionsTotal, longestStreak, 'light'),
      };

      const svgUrls: Record<AssetKey, string> = {
        hero: svgToDataUri(svgs.hero),
        marquee: svgToDataUri(svgs.marquee),
        experience: svgToDataUri(svgs.experience),
        topProjects: svgToDataUri(svgs.topProjects),
        recentRepos: svgToDataUri(svgs.recentRepos),
        stats: svgToDataUri(svgs.stats),
        snakeDark: svgToDataUri(svgs.snakeDark),
        snakeLight: svgToDataUri(svgs.snakeLight),
      };

      setLive({
        publicRepos,
        totalStars,
        contributionsTotal,
        currentStreak,
        topRepos,
        recentRepos,
        syncedAt,
        svgs,
        svgUrls,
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

  const activeSvgUrl = (key: AssetKey) => live?.svgUrls[key] || ASSET_URLS[key];
  const activeSvgRaw = (key: AssetKey, fallback: string) => live?.svgs[key] || fallback;

  const activeAutoRaw =
    autoFile === 'script'
      ? UPDATE_SCRIPT_RAW
      : autoFile === 'renderers'
        ? SVG_RENDERERS_RAW
        : autoFile === 'workflow'
          ? WORKFLOW_RAW
          : NOTIFY_WORKFLOW_RAW;

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-[#1f2328] transition-colors dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <header className="sticky top-0 z-30 border-b border-[#d0d7de] bg-white/90 backdrop-blur-md dark:border-[#30363d] dark:bg-[#161b22]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setTab('preview')}
            className="font-display shrink-0 cursor-pointer whitespace-nowrap text-lg font-bold tracking-tight text-[#1f2328] dark:text-white"
          >
            tricticle
          </button>

          <nav
            aria-label="README preview sections"
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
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

          <div className="shrink-0">
            <a
              href={`https://github.com/${USERNAME}/${USERNAME}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1e40af]"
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
            {live ? `SVGs regenerated live · ${live.syncedAt}` : `Synced from assets/*.svg`}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void syncLive()}
              disabled={syncing}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#f3f4f6] disabled:opacity-60 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Regenerating…' : 'Sync & Regenerate SVGs'}</span>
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
            <div className="flex items-center justify-between border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-xs text-[#656d76] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
              <span className="font-mono-code font-medium text-[#1f2328] dark:text-[#e6edf3]">
                {USERNAME} / README.md
              </span>
              <span>8 dynamically regenerated SVGs</span>
            </div>

            <div className="space-y-7 p-5 sm:p-8">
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
                  className="block w-full rounded-[20px]"
                />
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Top Projects
                  </h2>
                  <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                    Dynamically ranked by GitHub stars, forks, and recent activity
                  </p>
                </div>
                <img
                  src={activeSvgUrl('topProjects')}
                  alt="Dynamically regenerated top projects SVG"
                  className="block w-full rounded-[20px]"
                />
                {live && live.topRepos.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
                    {live.topRepos.map((repo, idx) => {
                      const liveUrl =
                        repo.homepage && repo.homepage.trim()
                          ? repo.homepage.startsWith('http')
                            ? repo.homepage
                            : `https://${repo.homepage}`
                          : null;
                      return (
                        <span key={repo.name} className="inline-flex items-center gap-1.5">
                          <strong className="text-[#1f2328] dark:text-[#e6edf3]">{repo.name}</strong>
                          <span>—</span>
                          {liveUrl && (
                            <>
                              <a
                                href={liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#0969da] hover:underline dark:text-[#58a6ff]"
                              >
                                Live
                              </a>
                              <span>·</span>
                            </>
                          )}
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#0969da] hover:underline dark:text-[#58a6ff]"
                          >
                            Code
                          </a>
                          {idx < live.topRepos.length - 1 && (
                            <span className="ml-2 text-[#d0d7de] dark:text-[#30363d]">|</span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Recently Updated Code
                  </h2>
                  <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                    Latest pushed commits, changed files, and line diffs across repositories
                  </p>
                </div>
                <img
                  src={activeSvgUrl('recentRepos')}
                  alt="Dynamically regenerated recently updated repositories SVG"
                  className="block w-full rounded-[20px]"
                />
                {live && live.recentRepos.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-[#d0d7de] dark:border-[#30363d]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#d0d7de] bg-[#f6f8fa] text-[#57606a] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Repository</th>
                          <th className="px-3 py-2 font-semibold">Latest Update</th>
                          <th className="px-3 py-2 font-semibold">Files Changed</th>
                          <th className="px-3 py-2 font-semibold">Diff</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#d0d7de] dark:divide-[#21262d]">
                        {live.recentRepos.map((repo) => {
                          const c = repo.latestCommit;
                          return (
                            <tr key={repo.name}>
                              <td className="px-3 py-2 font-semibold whitespace-nowrap">
                                <a
                                  href={repo.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#0969da] hover:underline dark:text-[#58a6ff]"
                                >
                                  {repo.name}
                                </a>
                              </td>
                              <td className="max-w-[280px] truncate px-3 py-2">
                                {c ? (
                                  <>
                                    <a
                                      href={c.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-mono-code mr-1.5 text-[#0969da] hover:underline dark:text-[#58a6ff]"
                                    >
                                      {c.sha}
                                    </a>
                                    <span>{c.message}</span>
                                  </>
                                ) : (
                                  `pushed ${relativeTime(repo.pushed_at)}`
                                )}
                              </td>
                              <td className="font-mono-code max-w-[220px] truncate px-3 py-2 text-[#57606a] dark:text-[#8b949e]">
                                {c?.topFiles?.length ? c.topFiles.join(', ') : '—'}
                              </td>
                              <td className="font-mono-code whitespace-nowrap px-3 py-2">
                                {c ? `+${c.additions} / -${c.deletions}` : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Numbers
                  </h2>
                  <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                    Public repos, stars earned, yearly contributions, and current day streak
                  </p>
                </div>
                <img
                  src={activeSvgUrl('stats')}
                  alt="Dynamically regenerated developer metrics SVG"
                  className="block w-full rounded-[20px]"
                />
              </section>

              <hr className="border-[#d0d7de] dark:border-[#21262d]" />

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  Contribution Snake
                </h2>
                <img
                  src={githubDark ? activeSvgUrl('snakeDark') : activeSvgUrl('snakeLight')}
                  alt="Dynamically regenerated GitHub contribution snake SVG"
                  className="block w-full rounded-[18px]"
                />
              </section>

              <p className="pt-2 text-center text-xs text-[#656d76] dark:text-[#8b949e]">
                All 8 SVGs regenerate on every push &amp; hourly via GitHub Actions
                {live ? ` · Last live sync: ${live.syncedAt}` : ''}.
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
            {KIT_ASSETS.map((asset) => (
              <div
                key={asset.path}
                className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 dark:border-[#30363d] dark:bg-[#161b22]">
                  <div>
                    <span className="font-mono-code text-xs font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      {asset.path}
                    </span>
                    <span className="ml-2.5 text-xs text-[#656d76] dark:text-[#8b949e]">
                      {asset.dimensions} {live ? '· Live regenerated' : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(asset.path, activeSvgRaw(asset.key, asset.raw))}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#d0d7de] bg-white px-2.5 py-1 text-xs font-medium text-[#1f2328] hover:bg-[#f3f4f6] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
                  >
                    {copiedKey === asset.path ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy SVG</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="p-4 sm:p-6">
                  <img
                    src={activeSvgUrl(asset.key)}
                    alt={asset.title}
                    className="block w-full rounded-xl"
                  />
                  <p className="mt-3 text-xs text-[#656d76] dark:text-[#8b949e]">
                    {asset.description}
                  </p>
                </div>
              </div>
            ))}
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
