import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { ContributionDay, ContributionSummary } from '../services/github';

interface ContributionSnakeProps {
  data: ContributionSummary;
}

interface Coord {
  week: number;
  day: number;
}

const SNAKE_LENGTH = 8;

const LEVEL_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'rgba(255, 255, 255, 0.055)',
  1: 'rgba(96, 165, 250, 0.28)',
  2: 'rgba(96, 165, 250, 0.50)',
  3: 'rgba(59, 130, 246, 0.78)',
  4: 'rgba(186, 224, 255, 0.96)',
};

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function ContributionSnake({ data }: ContributionSnakeProps) {
  const [playing, setPlaying] = useState(true);
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState<ContributionDay | null>(null);

  const weeks = useMemo(() => {
    const result: ContributionDay[][] = [];
    for (let i = 0; i < data.days.length; i += 7) {
      result.push(data.days.slice(i, i + 7));
    }
    return result;
  }, [data.days]);

  // Build serpentine path across the grid so the snake sweeps smoothly week by week
  const path = useMemo<Coord[]>(() => {
    const coords: Coord[] = [];
    for (let w = 0; w < weeks.length; w += 1) {
      const col = weeks[w];
      if (w % 2 === 0) {
        for (let d = 0; d < col.length; d += 1) {
          coords.push({ week: w, day: d });
        }
      } else {
        for (let d = col.length - 1; d >= 0; d -= 1) {
          coords.push({ week: w, day: d });
        }
      }
    }
    return coords;
  }, [weeks]);

  useEffect(() => {
    if (!playing || path.length === 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % path.length);
    }, 95);

    return () => window.clearInterval(timer);
  }, [playing, path.length]);

  const snakeMap = useMemo(() => {
    const map = new Map<string, number>();
    if (path.length === 0) return map;
    for (let i = 0; i < SNAKE_LENGTH; i += 1) {
      const idx = (step - i + path.length) % path.length;
      const c = path[idx];
      map.set(`${c.week}:${c.day}`, i);
    }
    return map;
  }, [path, step]);

  const eatenSet = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= step && i < path.length; i += 1) {
      const c = path[i];
      set.add(`${c.week}:${c.day}`);
    }
    return set;
  }, [path, step]);

  const monthMarkers = useMemo(() => {
    const markers: Array<{ label: string; weekIndex: number }> = [];
    let lastMonth = -1;
    weeks.forEach((col, weekIndex) => {
      const first = col[0];
      if (!first) return;
      const m = new Date(first.date).getMonth();
      if (m !== lastMonth && weekIndex < weeks.length - 2) {
        markers.push({ label: MONTH_LABELS[m], weekIndex });
        lastMonth = m;
      }
    });
    return markers;
  }, [weeks]);

  return (
    <div className="liquid-panel rounded-3xl p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Contribution Snake
          </h3>
          <p className="mt-1 text-sm text-slate-300/80">
            {data.isLive ? (
              <>
                <span className="font-mono-tabular text-white">{data.total.toLocaleString()}</span>{' '}
                contributions in the past year
                <span className="mx-2 text-slate-500">·</span>
                Longest streak{' '}
                <span className="font-mono-tabular text-white">{data.longestStreak}</span> days
              </>
            ) : (
              'Contribution grid unavailable while GitHub data is unreachable.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="liquid-button-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            aria-label={playing ? 'Pause snake animation' : 'Play snake animation'}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPlaying(true);
            }}
            className="liquid-button-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            aria-label="Restart snake animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Scrollable Heatmap Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px]">
          {/* Month labels */}
          <div className="relative mb-2 h-4 text-[11px] text-slate-400">
            {monthMarkers.map((marker) => (
              <span
                key={`${marker.label}-${marker.weekIndex}`}
                className="absolute"
                style={{ left: `${(marker.weekIndex / Math.max(weeks.length, 1)) * 100}%` }}
              >
                {marker.label}
              </span>
            ))}
          </div>

          <div
            className="grid gap-[4px]"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
            }}
            onMouseLeave={() => setHovered(null)}
          >
            {weeks.map((col, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[4px]">
                {col.map((day, dIdx) => {
                  const key = `${wIdx}:${dIdx}`;
                  const snakePos = snakeMap.get(key);
                  const isHead = snakePos === 0;
                  const isBody = snakePos !== undefined && snakePos > 0;
                  const isEaten = eatenSet.has(key) && day.count > 0;

                  let bg = LEVEL_STYLES[day.level];
                  let shadow = 'none';

                  if (isHead) {
                    bg = '#ffffff';
                    shadow = '0 0 12px rgba(191, 219, 254, 0.95)';
                  } else if (isBody && snakePos !== undefined) {
                    const fade = Math.max(0.28, 1 - snakePos / SNAKE_LENGTH);
                    bg = `rgba(147, 197, 253, ${fade.toFixed(2)})`;
                    shadow = `0 0 8px rgba(96, 165, 250, ${(fade * 0.6).toFixed(2)})`;
                  } else if (isEaten && playing) {
                    bg = 'rgba(255, 255, 255, 0.08)';
                  }

                  return (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHovered(day)}
                      onFocus={() => setHovered(day)}
                      aria-label={`${day.count} contributions on ${day.date}`}
                      className={`aspect-square w-full rounded-[3px] transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-blue-300 ${
                        isHead ? 'snake-head-cell z-10' : ''
                      }`}
                      style={{
                        backgroundColor: bg,
                        boxShadow: shadow,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer readout + legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <div className="min-h-[18px]">
          {hovered ? (
            <span>
              <span className="font-mono-tabular text-white">{hovered.count}</span>{' '}
              {hovered.count === 1 ? 'contribution' : 'contributions'} on{' '}
              <span className="font-mono-tabular text-slate-200">{hovered.date}</span>
            </span>
          ) : (
            <span>Hover any cell to inspect daily activity</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className="inline-block h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: LEVEL_STYLES[lvl] }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
