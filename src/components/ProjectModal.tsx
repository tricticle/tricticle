import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, GitFork, Star, X } from 'lucide-react';
import type { GitHubRepo } from '../services/github';
import { formatRelativeDate } from '../services/github';

interface ProjectModalProps {
  repo: GitHubRepo | null;
  artwork?: string;
  onClose: () => void;
}

export function ProjectModal({ repo, artwork, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!repo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [repo, onClose]);

  return (
    <AnimatePresence>
      {repo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050b]/75 p-4 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="liquid-button-secondary absolute right-5 top-5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              <X className="h-4 w-4" />
            </button>

            {artwork && (
              <div className="mb-5 overflow-hidden rounded-2xl border border-white/10">
                <img
                  src={artwork}
                  alt={`${repo.name} visual artwork`}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="pr-10">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-300/80">
                <span>{repo.language || 'Repository'}</span>
                <span aria-hidden="true">·</span>
                <span>Updated {formatRelativeDate(repo.pushed_at)}</span>
                {repo.fork && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Forked</span>
                  </>
                )}
              </div>
              <h2
                id="project-modal-title"
                className="font-display text-2xl font-semibold text-white sm:text-3xl"
              >
                {repo.name}
              </h2>
            </div>

            <p className="mt-4 max-w-[65ch] text-[15px] leading-relaxed text-slate-200/90">
              {repo.description || 'No description provided on GitHub yet.'}
            </p>

            {/* Unboxed metadata row */}
            <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-white/10 pt-5 text-sm text-slate-300">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 text-blue-300" />
                <span className="font-mono-tabular text-white">{repo.stargazers_count}</span>
                <span className="text-slate-400">stars</span>
              </div>
              <div className="flex items-center gap-1.5">
                <GitFork className="h-4 w-4 text-blue-300" />
                <span className="font-mono-tabular text-white">{repo.forks_count}</span>
                <span className="text-slate-400">forks</span>
              </div>
              <div>
                <span className="font-mono-tabular text-white">{repo.open_issues_count}</span>{' '}
                <span className="text-slate-400">open issues</span>
              </div>
            </div>

            {repo.topics && repo.topics.length > 0 && (
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                {repo.topics.join(' · ')}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className="liquid-button-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0"
              >
                <span>View on GitHub</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              {repo.homepage && (
                <a
                  href={
                    repo.homepage.startsWith('http')
                      ? repo.homepage
                      : `https://${repo.homepage}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="liquid-button-secondary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0"
                >
                  <span>Live Site</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
