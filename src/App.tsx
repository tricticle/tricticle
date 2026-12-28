import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Moon, Sun } from 'lucide-react';
import {
  ASSET_URLS,
  FULL_STACK_LINE,
  KIT_ASSETS,
  README_RAW,
  RECENT_REPO_LINKS,
  SOCIAL_BADGES,
  TOP_PROJECT_LINKS,
  UPDATE_SCRIPT_RAW,
  WORKFLOW_RAW,
} from './kitFiles';

type ViewTab = 'preview' | 'markdown' | 'assets' | 'automation';
type AutomationFile = 'script' | 'workflow';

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

  useEffect(() => {
    document.documentElement.classList.toggle('dark', githubDark);
  }, [githubDark]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-[#1f2328] transition-colors dark:bg-[#0d1117] dark:text-[#e6edf3]">
      {/* Clean 3-Zone Top Bar */}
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
              href="https://github.com/tricticle/tricticle"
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
                GitHub profile README preview ·{' '}
                <span className="font-mono-code text-[#1f2328] dark:text-[#e6edf3]">
                  tricticle/tricticle/README.md
                </span>
              </div>

              <div className="flex items-center gap-2">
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

            <article className="overflow-hidden rounded-xl border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#0d1117]">
              <div className="flex items-center justify-between border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-xs text-[#656d76] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
                <span className="font-mono-code font-medium text-[#1f2328] dark:text-[#e6edf3]">
                  tricticle / README.md
                </span>
                <span>Liquid Glass · 8 SVGs + GitHub Actions</span>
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
                    alt="Technical stack marquee"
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
                  <p className="text-sm leading-7 text-[#57606a] dark:text-[#8b949e]">
                    <strong className="text-[#1f2328] dark:text-[#e6edf3]">Stack:</strong>{' '}
                    {FULL_STACK_LINE.join(' · ')}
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

                <section className="space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      Top Projects
                    </h2>
                    <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                      Featured full-stack builds &amp; developer tools
                    </p>
                  </div>
                  <img
                    src={ASSET_URLS.topProjects}
                    alt="Top Projects: VELoop Rewards, DEV Toolz Pro, neXTwi"
                    className="block w-full rounded-[20px]"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
                    {TOP_PROJECT_LINKS.map((project, idx) => (
                      <span key={project.name} className="inline-flex items-center gap-1.5">
                        <strong className="text-[#1f2328] dark:text-[#e6edf3]">{project.name}</strong>
                        <span>—</span>
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#0969da] hover:underline dark:text-[#58a6ff]"
                        >
                          Live
                        </a>
                        <span>·</span>
                        <a
                          href={project.code}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#0969da] hover:underline dark:text-[#58a6ff]"
                        >
                          Code
                        </a>
                        {idx < TOP_PROJECT_LINKS.length - 1 && (
                          <span className="ml-2 text-[#d0d7de] dark:text-[#30363d]">|</span>
                        )}
                      </span>
                    ))}
                  </div>
                </section>

                <hr className="border-[#d0d7de] dark:border-[#21262d]" />

                <section className="space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      Recently Active
                    </h2>
                    <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                      Most recently pushed repositories
                    </p>
                  </div>
                  <img
                    src={ASSET_URLS.recentRepos}
                    alt="Recently active GitHub repositories"
                    className="block w-full rounded-[20px]"
                  />
                  <p className="text-center text-sm text-[#57606a] dark:text-[#8b949e]">
                    {RECENT_REPO_LINKS.map((repo, idx) => (
                      <span key={repo.name}>
                        <a
                          href={repo.href}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-[#0969da] hover:underline dark:text-[#58a6ff]"
                        >
                          {repo.name}
                        </a>{' '}
                        ({repo.lang})
                        {idx < RECENT_REPO_LINKS.length - 1 && <span> &nbsp;·&nbsp; </span>}
                      </span>
                    ))}
                  </p>
                </section>

                <hr className="border-[#d0d7de] dark:border-[#21262d]" />

                <section className="space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      Numbers
                    </h2>
                    <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                      Websites shipped, public repos, stars earned, contributions and day streak
                    </p>
                  </div>
                  <img
                    src={ASSET_URLS.stats}
                    alt="Developer numbers summary"
                    className="block w-full rounded-[20px]"
                  />
                  <p className="text-center text-xs text-[#656d76] dark:text-[#8b949e]">
                    <strong>36+</strong> production client websites shipped · live GitHub stats
                    refresh via Actions
                  </p>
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
                  Cards, numbers, and the contribution snake refresh automatically every 6 hours via
                  GitHub Actions.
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
                Loaded directly from <span className="font-mono-code">assets/*.svg</span> — pure
                GitHub-safe animated SVGs.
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
              <div className="inline-flex items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#eaeef2] p-0.5 dark:border-[#30363d] dark:bg-[#161b22]">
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
              </div>

              <button
                type="button"
                onClick={() =>
                  copyText(autoFile, autoFile === 'script' ? UPDATE_SCRIPT_RAW : WORKFLOW_RAW)
                }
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
                {autoFile === 'script' ? UPDATE_SCRIPT_RAW : WORKFLOW_RAW}
              </pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
