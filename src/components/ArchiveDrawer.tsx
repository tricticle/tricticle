import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface ArchiveDrawerProps {
  open: boolean;
  onClose: () => void;
}

type ArchiveTab = 'readme' | 'svg';

export function ArchiveDrawer({ open, onClose }: ArchiveDrawerProps) {
  const [tab, setTab] = useState<ArchiveTab>('readme');
  const [readme, setReadme] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    if (!readme && !error) {
      fetch('/README.md')
        .then((res) => {
          if (!res.ok) throw new Error('failed');
          return res.text();
        })
        .then(setReadme)
        .catch(() => setError(true));
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, readme, error, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050b]/75 p-4 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-panel relative max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-[28px] p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 id="archive-title" className="font-display text-xl font-semibold text-white">
                  Imported Repository Files
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Original assets from tricticle/tricticle
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close imported files"
                className="liquid-button-secondary flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="liquid-segment-track mb-5 inline-flex items-center gap-1 rounded-full p-1">
              <button
                type="button"
                onClick={() => setTab('readme')}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'readme'
                    ? 'liquid-segment-thumb text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                README.md
              </button>
              <button
                type="button"
                onClick={() => setTab('svg')}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'svg'
                    ? 'liquid-segment-thumb text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EOIpxI01 (2).svg
              </button>
            </div>

            <div className="max-h-[58vh] overflow-auto rounded-2xl border border-white/10 bg-[#050811]/60 p-4">
              {tab === 'readme' ? (
                <pre className="font-mono-tabular whitespace-pre-wrap text-xs leading-6 text-slate-200/90">
                  {error ? 'Unable to load README.md.' : readme || 'Loading README.md...'}
                </pre>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col items-center justify-center rounded-xl bg-white p-6">
                    <img
                      src="/tricticle-logo.svg"
                      alt="Original black tricticle signature SVG"
                      className="h-52 w-auto max-w-full object-contain"
                    />
                    <span className="mt-2 text-xs text-slate-600">Original (light surface)</span>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-xl bg-[#0b1020] p-6">
                    <img
                      src="/tricticle-logo.svg"
                      alt="Inverted white tricticle signature SVG"
                      className="h-52 w-auto max-w-full object-contain invert"
                    />
                    <span className="mt-2 text-xs text-slate-300">Inverted (dark surface)</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
