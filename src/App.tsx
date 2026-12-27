import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUpRight, GitFork, Star } from 'lucide-react';
import {
  ARTWORK_POOL,
  HERO_ARTWORK,
  PROFILE,
  PROJECT_ARTWORKS,
  SOCIAL_LINKS,
  STACK_GROUPS,
  STACK_MARQUEE,
} from './data/profile';
import {
  fetchGitHubPortfolio,
  formatRelativeDate,
  type GitHubRepo,
  type PortfolioData,
} from './services/github';
import { GlassCard } from './components/GlassCard';
import { ContributionSnake } from './components/ContributionSnake';
import { ProjectModal } from './components/ProjectModal';
import { ArchiveDrawer } from './components/ArchiveDrawer';

type ProjectFilter = 'recent' | 'top' | 'all';

function getRepoArtwork(repo: GitHubRepo, index: number): string | undefined {
  const key = repo.name.toLowerCase();
  if (PROJECT_ARTWORKS[key]) return PROJECT_ARTWORKS[key];
  if (key.includes('toolz')) return PROJECT_ARTWORKS['dev-toolz-pro'];
  if (key.includes('nextwi') || key.includes('twi')) return PROJECT_ARTWORKS.nextwi;
  if (key.includes('walli')) return PROJECT_ARTWORKS.wallipy;
  if (index < 3) return ARTWORK_POOL[index % ARTWORK_POOL.length];
  return undefined;
}

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ProjectFilter>('recent');
  const [selectedRepo, setSelectedRepo] = useState<{ repo: GitHubRepo; artwork?: string } | null>(
    null,
  );
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetchGitHubPortfolio(PROFILE.username)
      .then((data) => {
        if (active) setPortfolio(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.cyclingRoles.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const displayedRepos = useMemo(() => {
    const repos = portfolio?.repos ?? [];
    if (filter === 'top') {
      return [...repos]
        .sort(
          (a, b) =>
            b.stargazers_count - a.stargazers_count ||
            b.forks_count - a.forks_count ||
            new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
        )
        .slice(0, 6);
    }
    if (filter === 'recent') {
      return [...repos]
        .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
        .slice(0, 6);
    }
    return [...repos].sort(
      (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
    );
  }, [portfolio, filter]);

  const metrics = useMemo(() => {
    const publicRepos = portfolio?.user?.public_repos ?? portfolio?.repos.length ?? 0;
    const totalStars = portfolio?.totalStars ?? 0;
    const contributions = portfolio?.contributions.isLive
      ? portfolio.contributions.total
      : null;
    const currentStreak = portfolio?.contributions.isLive
      ? portfolio.contributions.currentStreak
      : null;

    return [
      {
        label: 'Public Repositories',
        value: loading ? '—' : publicRepos.toLocaleString(),
      },
      {
        label: 'Stars Earned',
        value: loading ? '—' : totalStars.toLocaleString(),
      },
      {
        label: 'Yearly Contributions',
        value: loading ? '—' : contributions !== null ? contributions.toLocaleString() : '—',
      },
      {
        label: 'Current Streak',
        value:
          loading ? '—' : currentStreak !== null ? `${currentStreak} days` : '—',
      },
    ];
  }, [portfolio, loading]);

  const marqueeItems = [...STACK_MARQUEE, ...STACK_MARQUEE];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-[#f2f5fb]">
        {/* Luminous drifting optical glass caustics */}
        <div className="ambient-canvas" aria-hidden="true">
          <div className="caustic-orb caustic-orb-1" />
          <div className="caustic-orb caustic-orb-2" />
          <div className="caustic-orb caustic-orb-3" />
        </div>

        {/* Sticky 3-Zone Liquid Glass Top Bar Contract */}
        <div className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
          <header className="liquid-nav mx-auto flex max-w-6xl items-center justify-between gap-8 rounded-full px-5 py-2.5 sm:px-6">
            {/* Zone 1: Single text element wordmark */}
            <a
              href="#top"
              className="font-display shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight text-white"
            >
              tricticle
            </a>

            {/* Zone 2: 4 concise single-line text navigation links */}
            <nav
              aria-label="Primary"
              className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex"
            >
              <a
                href="#projects"
                className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
              >
                Projects
              </a>
              <a
                href="#numbers"
                className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
              >
                Numbers
              </a>
              <a
                href="#about"
                className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
              >
                About
              </a>
              <a
                href="#connect"
                className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
              >
                Connect
              </a>
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="shrink-0">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="liquid-button-primary inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </header>
        </div>

        <main id="top" className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
          {/* Split-Screen Hero */}
          <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="mb-3 text-sm font-medium text-blue-300/90">
                {PROFILE.handle} · {PROFILE.location}
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white"
                style={{
                  fontSize: 'clamp(2.6rem, 5.2vw, 4.5rem)',
                  lineHeight: 1.04,
                  textWrap: 'balance',
                }}
              >
                {PROFILE.name}
              </h1>

              {/* Smooth animated cycling line */}
              <div className="mt-4 flex h-7 items-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={PROFILE.cyclingRoles[roleIndex]}
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="text-lg font-medium text-slate-200"
                  >
                    {PROFILE.cyclingRoles[roleIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>

              <p className="mt-5 max-w-[54ch] text-[15px] leading-7 text-slate-300/90 sm:text-base">
                {PROFILE.summary}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="liquid-button-primary inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-medium"
                >
                  <span>Explore Projects</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#connect"
                  className="liquid-button-secondary inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-medium"
                >
                  <span>Get in Touch</span>
                </a>
              </div>
            </motion.div>

            {/* Optical Liquid Glass Hero Visual Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="liquid-panel relative h-full min-h-[300px] overflow-hidden rounded-[32px] sm:min-h-[380px]">
                <img
                  src={HERO_ARTWORK}
                  alt="Translucent curved optical liquid glass ribbons refracting cobalt and pearl light"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/75 via-[#050811]/20 to-transparent" />

                {/* Floating frosted lens showcasing the imported calligraphic signature */}
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex flex-col items-center rounded-3xl border border-white/25 bg-white/10 px-8 py-5 backdrop-blur-xl"
                    style={{
                      boxShadow:
                        'inset 0 1px 0 0 rgba(255,255,255,0.45), 0 24px 48px -18px rgba(0,0,0,0.65)',
                    }}
                  >
                    <img
                      src="/tricticle-logo.svg"
                      alt="tricticle calligraphic wordmark"
                      className="h-24 w-auto max-w-[260px] object-contain invert sm:h-28"
                    />
                  </motion.div>
                </div>

                <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-slate-200/85">
                  <span>Full-stack · MERN · Next.js</span>
                  <span>Mumbai</span>
                </div>
              </div>
            </motion.div>
          </section>

          {/* Full-Width Live Numbers Strip */}
          <motion.section
            id="numbers"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-panel mt-8 grid grid-cols-2 divide-x divide-y divide-white/10 overflow-hidden rounded-3xl md:mt-10 md:grid-cols-4 md:divide-y-0"
            aria-label="GitHub numbers"
          >
            {metrics.map((metric) => (
              <div key={metric.label} className="px-5 py-6 sm:px-7 sm:py-7">
                <p className="text-xs font-medium text-slate-300/80">{metric.label}</p>
                <p className="font-mono-tabular mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                  {metric.value}
                </p>
              </div>
            ))}
          </motion.section>

          {/* Infinite Stack Marquee Ribbon */}
          <div className="my-12 border-y border-white/10 py-4 sm:my-14" aria-label="Tech stack marquee">
            <div className="marquee-viewport">
              <div className="marquee-track items-center gap-8">
                {marqueeItems.map((tech, idx) => (
                  <span
                    key={`${tech}-${idx}`}
                    className="flex items-center gap-8 whitespace-nowrap text-sm font-medium text-slate-300/85 sm:text-[15px]"
                  >
                    <span>{tech}</span>
                    <span aria-hidden="true" className="text-blue-300/50">
                      ·
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Projects Section (Recently Active & Top Starred) */}
          <section id="projects" className="scroll-mt-24">
            <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Projects
                </h2>
                <p className="mt-2 text-sm text-slate-300/80">
                  {portfolio?.isLive
                    ? 'Synced live from GitHub repositories.'
                    : 'Showing featured public projects from tricticle.'}
                </p>
              </div>

              {/* Interactive Liquid Glass Segmented Filter */}
              <div
                className="liquid-segment-track inline-flex w-fit items-center gap-1 rounded-full p-1"
                role="tablist"
                aria-label="Filter repositories"
              >
                {(
                  [
                    { id: 'recent', label: 'Recently Active' },
                    { id: 'top', label: 'Top Starred' },
                    { id: 'all', label: 'All Repos' },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(tab.id)}
                      className={`relative cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                        active ? 'text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="projectFilterThumb"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="liquid-segment-thumb absolute inset-0 rounded-full"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="liquid-card h-72 animate-pulse rounded-3xl p-6"
                  >
                    <div className="mb-4 h-36 rounded-2xl bg-white/5" />
                    <div className="h-5 w-2/3 rounded bg-white/10" />
                    <div className="mt-3 h-3 w-full rounded bg-white/5" />
                  </div>
                ))}
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {displayedRepos.map((repo, idx) => {
                    const artwork = getRepoArtwork(repo, idx);
                    const isFeatured = idx === 0 && filter !== 'all' && displayedRepos.length >= 3;

                    return (
                      <motion.div
                        key={repo.id}
                        layout
                        initial={{ opacity: 0, y: 14, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{
                          duration: 0.28,
                          delay: Math.min(idx * 0.04, 0.2),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={isFeatured ? 'md:col-span-2' : ''}
                      >
                        <GlassCard
                          onClick={() => setSelectedRepo({ repo, artwork })}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedRepo({ repo, artwork });
                            }
                          }}
                          className="group flex h-full cursor-pointer flex-col p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                        >
                          {artwork && (
                            <div
                              className={`mb-5 overflow-hidden rounded-2xl border border-white/10 bg-[#070b16] ${
                                isFeatured ? 'aspect-[21/9]' : 'aspect-[16/10]'
                              }`}
                            >
                              <img
                                src={artwork}
                                alt={`${repo.name} optical glass cover`}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                              />
                            </div>
                          )}

                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-display text-xl font-semibold text-white">
                              {repo.name}
                            </h3>
                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                          </div>

                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300/85">
                            {repo.description || 'Repository on GitHub.'}
                          </p>

                          {/* Unboxed metadata footer */}
                          <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-5 text-xs text-slate-400">
                            <span>{repo.language || 'Code'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatRelativeDate(repo.pushed_at)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-300">
                              <Star className="h-3 w-3 text-blue-300" />
                              {repo.stargazers_count}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-300">
                              <GitFork className="h-3 w-3 text-blue-300" />
                              {repo.forks_count}
                            </span>
                          </div>
                        </GlassCard>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          {/* Contribution Snake Section */}
          {portfolio && (
            <section className="mt-16 sm:mt-20">
              <ContributionSnake data={portfolio.contributions} />
            </section>
          )}

          {/* About & Connect Balanced 2-Column Section */}
          <section className="mt-16 grid grid-cols-1 gap-6 lg:mt-20 lg:grid-cols-12 lg:items-stretch">
            <div id="about" className="scroll-mt-24 lg:col-span-6">
              <GlassCard interactive={false} className="h-full p-6 sm:p-8">
                <h2 className="font-display text-2xl font-semibold text-white">About</h2>
                <p className="mt-4 max-w-[58ch] text-[15px] leading-7 text-slate-200/90">
                  {PROFILE.summary}
                </p>

                <dl className="mt-7 space-y-4 border-t border-white/10 pt-6">
                  {STACK_GROUPS.map((group) => (
                    <div
                      key={group.label}
                      className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4"
                    >
                      <dt className="shrink-0 text-xs font-medium text-slate-400 sm:w-32">
                        {group.label}
                      </dt>
                      <dd className="text-sm text-slate-200">{group.value}</dd>
                    </div>
                  ))}
                </dl>
              </GlassCard>
            </div>

            <div id="connect" className="scroll-mt-24 lg:col-span-6">
              <GlassCard interactive={false} className="h-full p-6 sm:p-8">
                <h2 className="font-display text-2xl font-semibold text-white">Connect</h2>
                <p className="mt-2 text-sm text-slate-300/80">
                  Find {PROFILE.handle} across platforms or collaborate on full-stack web apps.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm transition-colors hover:border-white/25 hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">{link.label}</p>
                        <p className="truncate text-xs text-slate-400">{link.handle}</p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </a>
                  ))}
                </div>
              </GlassCard>
            </div>
          </section>

          {/* Quiet Footer */}
          <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400">
            <p>
              {PROFILE.name} ({PROFILE.handle}) · {PROFILE.location}
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setArchiveOpen(true)}
                className="cursor-pointer transition-colors hover:text-white"
              >
                Imported Files
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                GitHub
              </a>
            </div>
          </footer>
        </main>

        {/* Modals */}
        <ProjectModal
          repo={selectedRepo?.repo ?? null}
          artwork={selectedRepo?.artwork}
          onClose={() => setSelectedRepo(null)}
        />
        <ArchiveDrawer open={archiveOpen} onClose={() => setArchiveOpen(false)} />
      </div>
    </MotionConfig>
  );
}
