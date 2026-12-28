import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Moon, RefreshCw, Sun } from 'lucide-react';
import {
  ASSET_URLS,
  KIT_ASSETS,
  NOTIFY_WORKFLOW_RAW,
  README_RAW,
  SOCIAL_BADGES,
  UPDATE_SCRIPT_RAW,
  USERNAME,
  WORKFLOW_RAW,
} from './kitFiles';

type ViewTab = 'preview' | 'markdown' | 'assets' | 'automation';
type AutomationFile = 'script' | 'workflow' | 'notify';

interface LiveCommit {
  sha: string;
  message: string;
  url: string;
  date: string | null;
  additions: number;
  deletions: number;
  filesChanged: number;
  topFiles: string[];
}

interface LiveRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  latestCommit?: LiveCommit | null;
}

interface LiveSnapshot {
  publicRepos: number;
  totalStars: number;
  contributionsTotal: number | null;
  currentStreak: number | null;
  topRepos: LiveRepo[];
  recentRepos: LiveRepo[];
  syncedAt: string;
}

function relativeTime(iso: string | null): string {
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

function computeStreak(days: Array<{ count?: number }>): number {
  let streak = 0;
  let i = days.length - 1;
  if (i >= 0 && (days[i].count ?? 0) === 0) i -= 1;
  while (i >= 0 && (days[i].count ?? 0) > 0) {
    streak += 1;
    i -= 1;
  }
  return streak;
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

      const user = userRes.ok ? ((await userRes.json()) as { public_repos?: number }) : null;
      const allRepos = ((await reposRes.json()) as LiveRepo[]).filter((r) => !r.archived);
      const totalStars = allRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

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

      const recentRepos = await Promise.all(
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

      let contributionsTotal: number | null = null;
      let currentStreak: number | null = null;
      if (contribRes && contribRes.ok) {
        const contrib = (await contribRes.json()) as {
          total?: { lastYear?: number };
          contributions?: Array<{ count?: number }>;
        };
        const days = contrib.contributions ?? [];
        contributionsTotal =
          contrib.total?.lastYear ?? days.reduce((sum, d) => sum + (d.count ?? 0), 0);
        currentStreak = computeStreak(days);
      }

      setLive({
        publicRepos: user?.public_repos ?? allRepos.length,
        totalStars,
        contributionsTotal,
        currentStreak,
        topRepos,
        recentRepos,
        syncedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      });
    } catch {
      setSyncError('Live GitHub sync unavailable right now (API rate limit or offline).');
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

  const activeAutoRaw =
    autoFile === 'script'
      ? UPDATE_SCRIPT_RAW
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
        {tab === 'preview' && (
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-[#656d76] dark:text-[#8b949e]">
                Live GitHub preview ·{' '}
                <span className="font-mono-code text-[#1f2328] dark:text-[#e6edf3]">
                  {USERNAME}/{USERNAME}/README.md
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void syncLive()}
                  disabled={syncing}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#f3f4f6] disabled:opacity-60 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>{syncing ? 'Syncing…' : 'Sync Live'}</span>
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

                <button
                  type="button"
                  onClick={() => copyText('readme-top', README_RAW)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#f3f4f6] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
                >
                  {copiedKey === 'readme-top' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy README</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {syncError && (
              <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
                {syncError}
              </p>
            )}

            <article className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]">
              <div className="flex items-center justify-between border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-xs text-[#656d76] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
                <span className="font-mono-code font-medium text-[#1f2328] dark:text-[#e6edf3]">
                  {USERNAME} / README.md
                </span>
                <span>{live ? `Live GitHub data · ${live.syncedAt}` : 'Dynamic GitHub Sync'}</span>
              </div>

              <div className="space-y-7 p-5 sm:p-8">
                <div className="space-y-3">
                  <img
                    src={ASSET_URLS.hero}
                    alt="Vighnesh Salvi — Full Stack Web Developer"
                    className="block w-full rounded-[22px]"
                  />
                  <img
                    src={ASSET_URLS.marquee}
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
                    src={ASSET_URLS.experience}
                    alt="Experience at VELoop Rewards and Softweb, BCA at VNSGU, and Certifications"
                    className="block w-full rounded-[20px]"
                  />
                </section>

                <hr className="border-[#d0d7de] dark:border-[#21262d]" />

                {/* Dynamic Top Projects */}
                <section className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      Top Projects
                    </h2>
                    <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                      Dynamically ranked by GitHub stars, forks, and recent activity
                    </p>
                  </div>

                  {live && live.topRepos.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {live.topRepos.map((repo, idx) => {
                        const liveUrl =
                          repo.homepage && repo.homepage.trim()
                            ? repo.homepage.startsWith('http')
                              ? repo.homepage
                              : `https://${repo.homepage}`
                            : null;
                        return (
                          <div
                            key={repo.name}
                            className="flex flex-col rounded-2xl border border-blue-400/25 bg-gradient-to-br from-[#081226] via-[#0c1b3a] to-[#060d1e] p-5 text-white"
                          >
                            <span className="font-mono-code text-[11px] text-[#7dd3fc]">
                              0{idx + 1} · TOP STARRED
                            </span>
                            <h3 className="font-display mt-2 truncate text-lg font-bold text-white">
                              {repo.name}
                            </h3>
                            <span className="font-mono-code mt-0.5 text-[11px] text-[#bae6fd]">
                              {relativeTime(repo.pushed_at)}
                            </span>
                            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-300">
                              {repo.description || 'Repository on GitHub.'}
                            </p>
                            <div className="mt-auto border-t border-white/10 pt-3.5 text-[11px]">
                              <p className="font-mono-code text-[#93c5fd]">
                                {repo.language || 'Code'} · ★ {repo.stargazers_count} · ⑂{' '}
                                {repo.forks_count}
                              </p>
                              <div className="mt-2 flex items-center gap-3 text-xs">
                                {liveUrl && (
                                  <a
                                    href={liveUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#7dd3fc] hover:underline"
                                  >
                                    Live
                                  </a>
                                )}
                                <a
                                  href={repo.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#bae6fd] hover:underline"
                                >
                                  Code
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <img
                      src={ASSET_URLS.topProjects}
                      alt="Top Projects SVG"
                      className="block w-full rounded-[20px]"
                    />
                  )}
                </section>

                <hr className="border-[#d0d7de] dark:border-[#21262d]" />

                {/* Dynamic Recently Updated Code & Commits */}
                <section className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      Recently Updated Code
                    </h2>
                    <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                      Latest pushed commits, changed files, and line diffs across repositories
                    </p>
                  </div>

                  {live && live.recentRepos.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {live.recentRepos.map((repo) => {
                          const c = repo.latestCommit;
                          return (
                            <div
                              key={repo.name}
                              className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-[#071022] to-[#0b1834] p-4 text-white"
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <a
                                  href={repo.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="truncate text-sm font-semibold text-white hover:text-[#7dd3fc] hover:underline"
                                >
                                  {repo.name}
                                </a>
                                <span className="font-mono-code shrink-0 text-[11px] text-[#7dd3fc]">
                                  {repo.language || 'Code'}
                                </span>
                              </div>
                              <p className="mt-1.5 truncate text-xs text-slate-200">
                                {c ? c.message : repo.description || 'Latest push synced from GitHub.'}
                              </p>
                              <p className="font-mono-code mt-2 truncate text-[11px] text-[#93c5fd]">
                                {c?.topFiles?.length
                                  ? c.filesChanged > c.topFiles.length
                                    ? `${c.topFiles.join(', ')} +${c.filesChanged - c.topFiles.length} more`
                                    : c.topFiles.join(', ')
                                  : 'repository files'}
                              </p>
                              <p className="font-mono-code mt-1 text-[11px] text-slate-400">
                                {c ? (
                                  <>
                                    <a
                                      href={c.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-slate-300 hover:underline"
                                    >
                                      {c.sha}
                                    </a>{' '}
                                    · +{c.additions} / -{c.deletions} · {relativeTime(c.date)}
                                  </>
                                ) : (
                                  `pushed ${relativeTime(repo.pushed_at)}`
                                )}
                              </p>
                            </div>
                          );
                        })}
                      </div>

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
                    </>
                  ) : (
                    <img
                      src={ASSET_URLS.recentRepos}
                      alt="Recently updated repositories SVG"
                      className="block w-full rounded-[20px]"
                    />
                  )}
                </section>

                <hr className="border-[#d0d7de] dark:border-[#21262d]" />

                {/* Dynamic Numbers */}
                <section className="space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      Numbers
                    </h2>
                    <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                      Public repos, stars earned, yearly contributions, and current day streak
                    </p>
                  </div>

                  {live ? (
                    <div className="grid grid-cols-2 divide-x divide-y divide-white/10 overflow-hidden rounded-2xl border border-blue-400/25 bg-gradient-to-br from-[#060c1b] via-[#0d1c3b] to-[#060c1b] text-center text-white md:grid-cols-4 md:divide-y-0">
                      <div className="px-4 py-5">
                        <p className="text-xs text-slate-400">Public Repos</p>
                        <p className="font-mono-code mt-1 text-2xl font-semibold text-white">
                          {live.publicRepos}
                        </p>
                      </div>
                      <div className="px-4 py-5">
                        <p className="text-xs text-slate-400">Stars Earned</p>
                        <p className="font-mono-code mt-1 text-2xl font-semibold text-[#e0f2fe]">
                          {live.totalStars}
                        </p>
                      </div>
                      <div className="px-4 py-5">
                        <p className="text-xs text-slate-400">Contributions (1y)</p>
                        <p className="font-mono-code mt-1 text-2xl font-semibold text-[#bae6fd]">
                          {live.contributionsTotal !== null ? live.contributionsTotal : '—'}
                        </p>
                      </div>
                      <div className="px-4 py-5">
                        <p className="text-xs text-slate-400">Current Streak</p>
                        <p className="font-mono-code mt-1 text-2xl font-semibold text-[#7dd3fc]">
                          {live.currentStreak !== null ? `${live.currentStreak}d` : '—'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={ASSET_URLS.stats}
                      alt="Developer numbers summary"
                      className="block w-full rounded-[20px]"
                    />
                  )}
                </section>

                <hr className="border-[#d0d7de] dark:border-[#21262d]" />

                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Contribution Snake
                  </h2>
                  <img
                    src={githubDark ? ASSET_URLS.snakeDark : ASSET_URLS.snakeLight}
                    alt="GitHub contribution snake"
                    className="block w-full rounded-[18px]"
                  />
                </section>

                <p className="pt-2 text-center text-xs text-[#656d76] dark:text-[#8b949e]">
                  Auto-synced on every push &amp; hourly via GitHub Actions
                  {live ? ` · Last live sync: ${live.syncedAt}` : ''}.
                </p>
              </div>
            </article>
          </section>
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
          <section className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#1f2328] dark:text-white">
                SVG Assets
              </h1>
              <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">
                Generated and refreshed automatically in{' '}
                <span className="font-mono-code">assets/*.svg</span> by{' '}
                <span className="font-mono-code">scripts/update.mjs</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5">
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
                        {asset.dimensions}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(asset.path, asset.raw)}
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
                    <img src={asset.previewUrl} alt={asset.title} className="block w-full rounded-xl" />
                    <p className="mt-3 text-xs text-[#656d76] dark:text-[#8b949e]">
                      {asset.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'automation' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#eaeef2] p-0.5 dark:border-[#30363d] dark:bg-[#161b22]">
                <button
                  type="button"
                  onClick={() => setAutoFile('script')}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-mono-code text-xs font-medium transition-colors ${
                    autoFile === 'script'
                      ? 'bg-white text-[#1f2328] shadow-sm dark:bg-[#0d1117] dark:text-white'
                      : 'text-[#656d76] dark:text-[#8b949e]'
                  }`}
                >
                  scripts/update.mjs
                </button>
                <button
                  type="button"
                  onClick={() => setAutoFile('workflow')}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-mono-code text-xs font-medium transition-colors ${
                    autoFile === 'workflow'
                      ? 'bg-white text-[#1f2328] shadow-sm dark:bg-[#0d1117] dark:text-white'
                      : 'text-[#656d76] dark:text-[#8b949e]'
                  }`}
                >
                  .github/workflows/profile.yml
                </button>
                <button
                  type="button"
                  onClick={() => setAutoFile('notify')}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-mono-code text-xs font-medium transition-colors ${
                    autoFile === 'notify'
                      ? 'bg-white text-[#1f2328] shadow-sm dark:bg-[#0d1117] dark:text-white'
                      : 'text-[#656d76] dark:text-[#8b949e]'
                  }`}
                >
                  notify-profile.example.yml
                </button>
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
