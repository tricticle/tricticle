export function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function truncate(str = '', max = 56) {
  const clean = String(str).replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export function formatIst(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${fmt.format(date).replace(/\b(am|pm)\b/i, (m) => m.toUpperCase())} IST`;
}

export function relativeDate(iso) {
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

function wrapLines(text, maxChars = 32, maxLines = 3) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return ['Active repository on GitHub.'];
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        lines.push(truncate(words.slice(i).join(' '), maxChars));
        return lines;
      }
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function themePalette(mode = 'dark') {
  const isDark = mode === 'dark';
  return isDark
    ? {
        isDark: true,
        bgA: '#050914',
        bgB: '#0c1b3a',
        bgC: '#060c1a',
        glassA: 'rgba(255,255,255,0.12)',
        glassB: 'rgba(186,230,253,0.04)',
        edgeA: 'rgba(255,255,255,0.52)',
        edgeB: 'rgba(186,230,253,0.18)',
        edgeC: 'rgba(147,197,253,0.34)',
        title: '#ffffff',
        titleGradA: '#ffffff',
        titleGradB: '#bae6fd',
        text: '#e2e8f0',
        muted: '#94a3b8',
        accent: '#7dd3fc',
        accent2: '#a5b4fc',
        divider: 'rgba(255,255,255,0.12)',
        fade: '#071022',
        pillBg: 'rgba(255,255,255,0.07)',
        pillEdge: 'rgba(255,255,255,0.16)',
        orb1: '#3b82f6',
        orb2: '#67e8f9',
        orb3: '#818cf8',
        orbOpacity1: '0.62',
        orbOpacity2: '0.42',
        orbOpacity3: '0.36',
      }
    : {
        isDark: false,
        bgA: '#f2f7ff',
        bgB: '#e3efff',
        bgC: '#eef4ff',
        glassA: 'rgba(255,255,255,0.82)',
        glassB: 'rgba(219,234,254,0.45)',
        edgeA: 'rgba(255,255,255,0.95)',
        edgeB: 'rgba(59,130,246,0.22)',
        edgeC: 'rgba(99,102,241,0.24)',
        title: '#0f172a',
        titleGradA: '#0f172a',
        titleGradB: '#1d4ed8',
        text: '#1e293b',
        muted: '#475569',
        accent: '#1d4ed8',
        accent2: '#4338ca',
        divider: 'rgba(15,23,42,0.1)',
        fade: '#eaf2ff',
        pillBg: 'rgba(255,255,255,0.68)',
        pillEdge: 'rgba(37,99,235,0.18)',
        orb1: '#60a5fa',
        orb2: '#7dd3fc',
        orb3: '#a5b4fc',
        orbOpacity1: '0.44',
        orbOpacity2: '0.38',
        orbOpacity3: '0.32',
      };
}

export const LANGUAGE_COLORS = {
  TypeScript: '#3b82f6',
  JavaScript: '#f59e0b',
  PHP: '#818cf8',
  HTML: '#f97316',
  CSS: '#38bdf8',
  Python: '#22c55e',
  Java: '#ef4444',
  C: '#94a3b8',
  'C++': '#ec4899',
  Shell: '#10b981',
  Kotlin: '#a855f7',
  Dockerfile: '#0ea5e9',
  SVG: '#2dd4bf',
};

export function buildDynamicMarqueeTerms(repos = [], languageBreakdown = []) {
  const rankedLangs = languageBreakdown.map((l) => l.name);
  const counts = new Map();
  for (const repo of repos) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) || 0) + 3);
    if (Array.isArray(repo.topics)) {
      for (const topic of repo.topics) {
        const label = String(topic).trim();
        if (label) counts.set(label, (counts.get(label) || 0) + 1);
      }
    }
  }
  const rankedTopics = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const baseline = [
    'Next.js',
    'React',
    'TypeScript',
    'Node.js',
    'Express.js',
    'PostgreSQL',
    'Drizzle ORM',
    'MongoDB',
    'PHP',
    'Docker',
    'CI/CD',
    'Technical SEO',
  ];

  const seen = new Set();
  const merged = [];
  for (const item of [...rankedLangs, ...rankedTopics, ...baseline]) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
    if (merged.length >= 20) break;
  }
  return merged;
}

export function renderHeroSvg(
  {
    name = 'Vighnesh Salvi',
    handle = '@tricticle',
    location = 'Vapi, Gujarat, India',
    publicRepos = 0,
    totalStars = 0,
    contributionsTotal = 0,
    topLanguage = 'TypeScript',
    latestRepo = null,
  },
  mode = 'dark',
) {
  const p = themePalette(mode);
  const line1 = `${publicRepos} repos · ${totalStars} stars · ${contributionsTotal} commits (1y)`;
  const line2 = latestRepo
    ? truncate(`Latest: ${latestRepo.name} · ${latestRepo.latestCommit?.message || relativeDate(latestRepo.pushed_at)}`, 44)
    : 'Next.js · TypeScript · Drizzle · Neon PG';
  const line3 = `${topLanguage} · Docker · CI/CD · 36+ sites shipped`;
  const line4 = 'Technical SEO · GEO · AEO · Gen AI';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="304" viewBox="0 0 640 304" role="img" aria-label="${escXml(name)} — Full Stack Web Developer">
  <defs>
    <clipPath id="hc_${mode}"><rect width="640" height="304" rx="28" /></clipPath>
    <clipPath id="hcard_${mode}"><rect x="18" y="18" width="604" height="268" rx="22" /></clipPath>
    <linearGradient id="hbg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="52%" stop-color="${p.bgB}" />
      <stop offset="100%" stop-color="${p.bgC}" />
    </linearGradient>
    <radialGradient id="ho1_${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.orb1}" stop-opacity="${p.orbOpacity1}" />
      <stop offset="100%" stop-color="${p.orb1}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="ho2_${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.orb2}" stop-opacity="${p.orbOpacity2}" />
      <stop offset="100%" stop-color="${p.orb2}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="ho3_${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.orb3}" stop-opacity="${p.orbOpacity3}" />
      <stop offset="100%" stop-color="${p.orb3}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="hgf_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="hge_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="50%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <linearGradient id="htitle_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.titleGradA}" />
      <stop offset="100%" stop-color="${p.titleGradB}" />
    </linearGradient>
    <linearGradient id="hsheen_${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="50%" stop-color="#ffffff" stop-opacity="${p.isDark ? '0.16' : '0.42'}" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <filter id="hblur_${mode}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="24" />
    </filter>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
      .line { opacity: 0; transform: translateY(8px); }
      .l1 { animation: cyc_${mode} 16s cubic-bezier(0.16,1,0.3,1) 0s infinite; }
      .l2 { animation: cyc_${mode} 16s cubic-bezier(0.16,1,0.3,1) 4s infinite; }
      .l3 { animation: cyc_${mode} 16s cubic-bezier(0.16,1,0.3,1) 8s infinite; }
      .l4 { animation: cyc_${mode} 16s cubic-bezier(0.16,1,0.3,1) 12s infinite; }
      @keyframes cyc_${mode} {
        0% { opacity: 0; transform: translateY(8px); }
        5% { opacity: 1; transform: translateY(0px); }
        21% { opacity: 1; transform: translateY(0px); }
        26% { opacity: 0; transform: translateY(-7px); }
        100% { opacity: 0; transform: translateY(-7px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .l1 { opacity: 1 !important; transform: none !important; animation: none !important; }
        .l2, .l3, .l4 { opacity: 0 !important; animation: none !important; }
      }
    </style>
  </defs>
  <g clip-path="url(#hc_${mode})">
    <rect width="640" height="304" fill="url(#hbg_${mode})" />
    <g filter="url(#hblur_${mode})">
      <circle cx="150" cy="70" r="170" fill="url(#ho1_${mode})">
        <animateTransform attributeName="transform" type="translate" values="0,0; 48,22; -16,10; 0,0" dur="18s" repeatCount="indefinite" />
      </circle>
      <circle cx="520" cy="110" r="155" fill="url(#ho2_${mode})">
        <animateTransform attributeName="transform" type="translate" values="0,0; -42,26; 14,-12; 0,0" dur="22s" repeatCount="indefinite" />
      </circle>
      <circle cx="380" cy="260" r="145" fill="url(#ho3_${mode})">
        <animateTransform attributeName="transform" type="translate" values="0,0; -30,-20; 18,-6; 0,0" dur="20s" repeatCount="indefinite" />
      </circle>
    </g>
    <g clip-path="url(#hcard_${mode})">
      <rect x="18" y="18" width="604" height="268" rx="22" fill="url(#hgf_${mode})" />
      <rect x="-260" y="0" width="210" height="330" fill="url(#hsheen_${mode})" transform="skewX(-18)">
        <animateTransform attributeName="transform" type="translate" values="-260,0; 920,0; 920,0" keyTimes="0;0.42;1" dur="9s" repeatCount="indefinite" additive="sum" />
      </rect>
    </g>
    <rect x="18" y="18" width="604" height="268" rx="22" fill="none" stroke="url(#hge_${mode})" stroke-width="1.4" />
    <text x="48" y="72" class="sans" font-size="15" font-weight="600" fill="${p.accent}">${escXml(handle)}  ·  ${escXml(location)}</text>
    <text x="46" y="138" class="sans" font-size="52" font-weight="700" letter-spacing="-1.6" fill="url(#htitle_${mode})">${escXml(name)}</text>
    <text x="48" y="169" class="sans" font-size="17" font-weight="500" fill="${p.text}">Full Stack Web Developer</text>
    <rect x="46" y="192" width="548" height="46" rx="14" fill="${p.pillBg}" stroke="${p.pillEdge}" stroke-width="1.1" />
    <g class="mono" font-size="15.5" font-weight="500" fill="${p.title}">
      <text x="64" y="220" class="line l1">${escXml(line1)}</text>
      <text x="64" y="220" class="line l2">${escXml(line2)}</text>
      <text x="64" y="220" class="line l3">${escXml(line3)}</text>
      <text x="64" y="220" class="line l4">${escXml(line4)}</text>
    </g>
    <text x="48" y="264" class="sans" font-size="13.5" fill="${p.muted}">Next.js · React · Node.js · PostgreSQL · MongoDB · Docker</text>
  </g>
</svg>
`;
}

function resolveChipColor(label = '', idx = 0) {
  const exact = Object.entries(LANGUAGE_COLORS).find(
    ([k]) => k.toLowerCase() === label.toLowerCase(),
  );
  if (exact) return exact[1];
  const fallback = ['#38bdf8', '#818cf8', '#22d3ee', '#60a5fa', '#34d399', '#a78bfa'];
  return fallback[idx % fallback.length];
}

function buildMarqueeChipRow(terms, y, height, fontSize, gap, p, rowKey, mode) {
  const safe = terms.length > 0 ? terms : ['Next.js', 'React', 'TypeScript', 'Node.js'];
  const charW = fontSize * 0.62;
  const padLeft = 28;
  const padRight = 16;

  // Ensure a single sequence is comfortably wider than the 640px capsule
  let seq = [...safe];
  const calcWidth = (list) =>
    list.reduce((sum, label) => sum + Math.round(label.length * charW + padLeft + padRight) + gap, 0);
  while (calcWidth(seq) < 760) {
    seq = [...seq, ...safe];
  }

  let cursor = 0;
  const chips = seq.map((rawLabel, idx) => {
    const label = rawLabel.replace(/-/g, ' ');
    const width = Math.round(label.length * charW + padLeft + padRight);
    const x = cursor;
    cursor += width + gap;
    const color = resolveChipColor(rawLabel, idx + (rowKey === 'r2' ? 3 : 0));
    const dotDelay = ((idx % 6) * 0.45).toFixed(2);
    const textY = Math.round(y + height / 2 + fontSize * 0.34);
    const dotY = Math.round(y + height / 2);

    return `<g transform="translate(${x}, ${y})">
        <rect width="${width}" height="${height}" rx="${Math.round(height / 2)}" fill="${p.pillBg}" stroke="${p.pillEdge}" stroke-width="1" />
        <line x1="${Math.round(height / 2)}" y1="1" x2="${width - Math.round(height / 2)}" y2="1" stroke="${p.isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.85)'}" stroke-width="0.9" />
        <circle cx="15" cy="${dotY - y}" r="3.4" fill="${color}">
          <animate attributeName="opacity" values="1;0.4;1" dur="2.6s" begin="${dotDelay}s" repeatCount="indefinite" />
          <animate attributeName="r" values="3.2;4.1;3.2" dur="2.6s" begin="${dotDelay}s" repeatCount="indefinite" />
        </circle>
        <text x="26" y="${textY - y}" class="chip">${escXml(label)}</text>
      </g>`;
  });

  return {
    loopWidth: cursor,
    markup: chips.join('\n        '),
  };
}

export function renderMarqueeSvg(terms = [], mode = 'dark') {
  const p = themePalette(mode);
  const safeTerms = terms.length > 0 ? terms : buildDynamicMarqueeTerms([]);

  // Split into two balanced counter-scrolling rows for depth
  const row1Terms = safeTerms.filter((_, i) => i % 2 === 0);
  const row2Terms = safeTerms.filter((_, i) => i % 2 === 1);
  if (row2Terms.length < 4) row2Terms.push(...safeTerms.slice(0, 4));

  const r1 = buildMarqueeChipRow(row1Terms, 13, 34, 13.5, 10, p, 'r1', mode);
  const r2 = buildMarqueeChipRow(row2Terms, 57, 34, 13.5, 10, p, 'r2', mode);

  const dur1 = Math.max(22, Math.round(r1.loopWidth / 34));
  const dur2 = Math.max(26, Math.round(r2.loopWidth / 28));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="104" viewBox="0 0 640 104" role="img" aria-label="Infinite animated tech stack marquee">
  <defs>
    <clipPath id="mq_${mode}"><rect x="1" y="1" width="638" height="102" rx="22" /></clipPath>
    <linearGradient id="mqbg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="50%" stop-color="${p.bgB}" />
      <stop offset="100%" stop-color="${p.bgC}" />
    </linearGradient>
    <linearGradient id="mqg_${mode}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <radialGradient id="mqo1_${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.orb1}" stop-opacity="${p.isDark ? '0.58' : '0.42'}" />
      <stop offset="100%" stop-color="${p.orb1}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="mqo2_${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.orb2}" stop-opacity="${p.isDark ? '0.46' : '0.38'}" />
      <stop offset="100%" stop-color="${p.orb2}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="mqo3_${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.orb3}" stop-opacity="${p.isDark ? '0.42' : '0.34'}" />
      <stop offset="100%" stop-color="${p.orb3}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="mqsheen_${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="50%" stop-color="#ffffff" stop-opacity="${p.isDark ? '0.2' : '0.5'}" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="mqe_${mode}" x1="-50%" y1="0%" x2="50%" y2="0%">
      <stop offset="0%" stop-color="${p.edgeB}" />
      <stop offset="50%" stop-color="${p.edgeA}" />
      <stop offset="100%" stop-color="${p.edgeB}" />
      <animate attributeName="x1" values="-100%;100%" dur="6s" repeatCount="indefinite" />
      <animate attributeName="x2" values="0%;200%" dur="6s" repeatCount="indefinite" />
    </linearGradient>
    <linearGradient id="mqfl_${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.fade}" stop-opacity="1" />
      <stop offset="100%" stop-color="${p.fade}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="mqfr_${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.fade}" stop-opacity="0" />
      <stop offset="100%" stop-color="${p.fade}" stop-opacity="1" />
    </linearGradient>
    <filter id="mqblur_${mode}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="20" />
    </filter>
    <style>
      .chip { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 600; fill: ${p.title}; letter-spacing: 0.15px; }
      .mq-row1 { animation: mq_left_${mode} ${dur1}s linear infinite; will-change: transform; }
      .mq-row2 { animation: mq_right_${mode} ${dur2}s linear infinite; will-change: transform; }
      @keyframes mq_left_${mode} {
        0% { transform: translateX(0px); }
        100% { transform: translateX(-${r1.loopWidth}px); }
      }
      @keyframes mq_right_${mode} {
        0% { transform: translateX(-${r2.loopWidth}px); }
        100% { transform: translateX(0px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .mq-row1, .mq-row2 { animation: none !important; transform: translateX(0) !important; }
      }
    </style>
  </defs>
  <g clip-path="url(#mq_${mode})">
    <rect width="640" height="104" fill="url(#mqbg_${mode})" />

    <!-- Animated ambient liquid aurora orbs -->
    <g filter="url(#mqblur_${mode})">
      <circle cx="110" cy="36" r="88" fill="url(#mqo1_${mode})">
        <animateTransform attributeName="transform" type="translate" values="0,0; 220,24; 100,-12; 0,0" dur="14s" repeatCount="indefinite" />
      </circle>
      <circle cx="520" cy="70" r="94" fill="url(#mqo2_${mode})">
        <animateTransform attributeName="transform" type="translate" values="0,0; -240,-28; -90,14; 0,0" dur="17s" repeatCount="indefinite" />
      </circle>
      <circle cx="320" cy="52" r="76" fill="url(#mqo3_${mode})">
        <animateTransform attributeName="transform" type="translate" values="-80,10; 140,-14; -80,10" dur="12s" repeatCount="indefinite" />
      </circle>
    </g>

    <rect width="640" height="104" fill="url(#mqg_${mode})" />

    <!-- Row 1: mathematically seamless infinite scroll LEFT -->
    <g class="mq-row1">
      <g transform="translate(0, 0)">
        ${r1.markup}
      </g>
      <g transform="translate(${r1.loopWidth}, 0)">
        ${r1.markup}
      </g>
    </g>

    <!-- Row 2: mathematically seamless counter-scroll RIGHT -->
    <g class="mq-row2" opacity="${p.isDark ? '0.92' : '0.95'}">
      <g transform="translate(0, 0)">
        ${r2.markup}
      </g>
      <g transform="translate(${r2.loopWidth}, 0)">
        ${r2.markup}
      </g>
    </g>

    <!-- Sweeping diagonal glass specular sheen -->
    <rect x="-180" y="-12" width="140" height="130" fill="url(#mqsheen_${mode})" transform="skewX(-20)">
      <animateTransform attributeName="transform" type="translate" values="-180,0; 820,0; 820,0" keyTimes="0;0.48;1" dur="6.5s" repeatCount="indefinite" additive="sum" />
    </rect>

    <!-- Soft capsule edge fades -->
    <rect x="0" y="0" width="52" height="104" fill="url(#mqfl_${mode})" />
    <rect x="588" y="0" width="52" height="104" fill="url(#mqfr_${mode})" />
  </g>
  <rect x="1" y="1" width="638" height="102" rx="22" fill="none" stroke="url(#mqe_${mode})" stroke-width="1.35" />
</svg>
`;
}

export function renderExperienceSvg(syncedAt = '', mode = 'dark') {
  const p = themePalette(mode);
  const stamp = syncedAt || formatIst();

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="456" viewBox="0 0 640 456" role="img" aria-label="Experience, Education, and Certifications">
  <defs>
    <clipPath id="ec_${mode}"><rect width="640" height="456" rx="26" /></clipPath>
    <linearGradient id="ebg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="55%" stop-color="${p.bgB}" />
      <stop offset="100%" stop-color="${p.bgC}" />
    </linearGradient>
    <linearGradient id="egf_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="ege_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="55%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#ec_${mode})">
    <rect width="640" height="456" fill="url(#ebg_${mode})" />

    <!-- Top Card: Experience -->
    <rect x="18" y="18" width="604" height="270" rx="22" fill="url(#egf_${mode})" stroke="url(#ege_${mode})" stroke-width="1.2" />
    <text x="42" y="52" class="sans" font-size="13.5" font-weight="700" letter-spacing="0.8" fill="${p.accent}">EXPERIENCE</text>
    <text x="598" y="52" text-anchor="end" class="mono" font-size="11.5" fill="${p.muted}">${escXml(stamp)}</text>

    <text x="42" y="88" class="sans" font-size="22" font-weight="700" fill="${p.title}">VELoop Rewards</text>
    <text x="598" y="86" text-anchor="end" class="mono" font-size="12.5" fill="${p.accent}">Nov – Dec 2026</text>
    <text x="42" y="110" class="sans" font-size="14" font-weight="500" fill="${p.muted}">Full Stack Development Intern · Remote</text>
    <text x="42" y="135" class="sans" font-size="14.5" fill="${p.text}">Built 55-level Apple Worm Adventure with Next.js, Drizzle ORM &amp; Neon PG.</text>
    <text x="42" y="156" class="sans" font-size="14.5" fill="${p.text}">Secured rewards with HMAC-SHA256 tokens, idempotency &amp; audit logs.</text>

    <line x1="42" y1="176" x2="598" y2="176" stroke="${p.divider}" />

    <text x="42" y="208" class="sans" font-size="22" font-weight="700" fill="${p.title}">Softweb</text>
    <text x="598" y="206" text-anchor="end" class="mono" font-size="12.5" fill="${p.accent}">Mar 2025 – Oct 2026</text>
    <text x="42" y="230" class="sans" font-size="14" font-weight="500" fill="${p.muted}">Full Stack Web Developer · Vapi, Gujarat</text>
    <text x="42" y="255" class="sans" font-size="14.5" fill="${p.text}">Shipped 36+ production websites with Docker, CI/CD &amp; SEO / GEO / AEO.</text>

    <!-- Bottom Card: Education & Certifications -->
    <rect x="18" y="304" width="604" height="134" rx="22" fill="url(#egf_${mode})" stroke="url(#ege_${mode})" stroke-width="1.2" />
    <text x="42" y="338" class="sans" font-size="13.5" font-weight="700" letter-spacing="0.8" fill="${p.accent}">EDUCATION &amp; CERTIFICATIONS</text>
    <text x="42" y="370" class="sans" font-size="18" font-weight="700" fill="${p.title}">BCA — Veer Narmad South Gujarat University</text>
    <text x="598" y="369" text-anchor="end" class="mono" font-size="12.5" fill="${p.accent}">Mar 2024</text>
    <text x="42" y="400" class="sans" font-size="14.5" fill="${p.text}">Graphic Design Certification (VNSGU, Apr 2024)</text>
    <text x="42" y="421" class="sans" font-size="14.5" fill="${p.text}">Digital Marketing &amp; Generative AI Certification (Skill Nation)</text>
  </g>
</svg>
`;
}

export function renderTopProjectCardSvg(repo, index = 0, mode = 'dark') {
  const p = themePalette(mode);
  const accent = index === 1 ? p.accent2 : p.accent;
  const descLines = wrapLines(repo?.description || 'Open-source repository on GitHub.', 32, 3);
  const descSvg = descLines
    .map(
      (line, lIdx) =>
        `<text x="24" y="${116 + lIdx * 20}" class="sans" font-size="14.5" fill="${p.text}">${escXml(line)}</text>`,
    )
    .join('\n    ');
  const lang = escXml(repo?.language || 'Code');
  const stats = `★ ${repo?.stargazers_count ?? 0}  ·  ⑂ ${repo?.forks_count ?? 0}  ·  ${relativeDate(repo?.pushed_at)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="226" viewBox="0 0 380 226" role="img" aria-label="${escXml(repo?.name || 'Project')}">
  <defs>
    <clipPath id="tpc_${index}_${mode}"><rect width="380" height="226" rx="22" /></clipPath>
    <linearGradient id="tpbg_${index}_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="100%" stop-color="${p.bgB}" />
    </linearGradient>
    <radialGradient id="tpg_${index}_${mode}" cx="18%" cy="8%" r="72%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="${p.isDark ? '0.28' : '0.20'}" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="tpe_${index}_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="55%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#tpc_${index}_${mode})">
    <rect width="380" height="226" fill="url(#tpbg_${index}_${mode})" />
    <rect width="380" height="226" fill="url(#tpg_${index}_${mode})" />
    <rect x="1" y="1" width="378" height="224" rx="21" fill="none" stroke="url(#tpe_${index}_${mode})" stroke-width="1.3" />
    <text x="24" y="38" class="mono" font-size="12.5" font-weight="600" fill="${accent}">0${index + 1} · ${lang}</text>
    <text x="356" y="38" text-anchor="end" class="sans" font-size="12.5" font-weight="600" fill="${p.muted}">Open →</text>
    <text x="24" y="76" class="sans" font-size="25" font-weight="700" letter-spacing="-0.4" fill="${p.title}">${escXml(truncate(repo?.name || 'Repository', 19))}</text>
    ${descSvg}
    <line x1="24" y1="180" x2="356" y2="180" stroke="${p.divider}" />
    <text x="24" y="205" class="mono" font-size="13" font-weight="500" fill="${accent}">${escXml(stats)}</text>
  </g>
</svg>
`;
}

export function renderRecentCardSvg(repo, index = 0, mode = 'dark') {
  const p = themePalette(mode);
  const c = repo?.latestCommit;
  const lang = escXml(repo?.language || 'Code');
  const msgLines = wrapLines(
    c?.message || repo?.description || 'Latest push synced from GitHub.',
    35,
    2,
  );
  const msgSvg = msgLines
    .map(
      (line, i) =>
        `<text x="24" y="${84 + i * 21}" class="sans" font-size="15" font-weight="500" fill="${p.text}">${escXml(line)}</text>`,
    )
    .join('\n    ');
  const filesLabel = c?.topFiles?.length
    ? truncate(
        c.filesChanged > c.topFiles.length
          ? `${c.topFiles.join(', ')} +${c.filesChanged - c.topFiles.length} more`
          : c.topFiles.join(', '),
        38,
      )
    : 'Repository files updated';
  const hasDiff = c && (c.additions > 0 || c.deletions > 0 || c.filesChanged > 0);
  const diffText = c
    ? hasDiff
      ? `+${c.additions} / -${c.deletions}  ·  ${c.sha}  ·  ${relativeDate(c.date || repo?.pushed_at)}`
      : `commit ${c.sha}  ·  ${relativeDate(c.date || repo?.pushed_at)}`
    : `pushed ${relativeDate(repo?.pushed_at)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="196" viewBox="0 0 400 196" role="img" aria-label="Recent commit on ${escXml(repo?.name || 'repo')}">
  <defs>
    <clipPath id="rc_${index}_${mode}"><rect width="400" height="196" rx="22" /></clipPath>
    <linearGradient id="rcbg_${index}_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="100%" stop-color="${p.bgB}" />
    </linearGradient>
    <linearGradient id="rcg_${index}_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="rce_${index}_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="55%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#rc_${index}_${mode})">
    <rect width="400" height="196" fill="url(#rcbg_${index}_${mode})" />
    <rect x="1" y="1" width="398" height="194" rx="21" fill="url(#rcg_${index}_${mode})" stroke="url(#rce_${index}_${mode})" stroke-width="1.25" />
    <text x="24" y="42" class="sans" font-size="21" font-weight="700" fill="${p.title}">${escXml(truncate(repo?.name || 'repo', 20))}</text>
    <text x="376" y="41" text-anchor="end" class="mono" font-size="12.5" font-weight="600" fill="${p.accent}">${lang}</text>
    ${msgSvg}
    <text x="24" y="138" class="mono" font-size="12.5" fill="${p.accent}">${escXml(filesLabel)}</text>
    <line x1="24" y1="154" x2="376" y2="154" stroke="${p.divider}" />
    <text x="24" y="176" class="mono" font-size="12.5" fill="${p.muted}">${escXml(diffText)}</text>
  </g>
</svg>
`;
}

export function renderStatsSvg(
  {
    publicRepos = 0,
    totalStars = 0,
    contributionsTotal = 0,
    currentStreak = 0,
  },
  mode = 'dark',
) {
  const p = themePalette(mode);
  const cells = [
    { label: 'Public Repos', value: String(publicRepos), color: p.title, x: 160, y: 78 },
    { label: 'Stars Earned', value: String(totalStars), color: p.accent, x: 480, y: 78 },
    { label: 'Contributions (1y)', value: String(contributionsTotal), color: p.accent2, x: 160, y: 186 },
    { label: 'Current Streak', value: `${currentStreak}d`, color: p.title, x: 480, y: 186 },
  ];

  const nodes = cells
    .map(
      (c) => `    <text x="${c.x}" y="${c.y - 24}" text-anchor="middle" class="sans" font-size="15" font-weight="500" fill="${p.muted}">${escXml(c.label)}</text>
    <text x="${c.x}" y="${c.y + 20}" text-anchor="middle" class="mono" font-size="42" font-weight="700" fill="${c.color}">${escXml(c.value)}</text>`,
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="236" viewBox="0 0 640 236" role="img" aria-label="Dynamic developer metrics summary">
  <defs>
    <clipPath id="stc_${mode}"><rect width="640" height="236" rx="26" /></clipPath>
    <linearGradient id="stbg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="50%" stop-color="${p.bgB}" />
      <stop offset="100%" stop-color="${p.bgC}" />
    </linearGradient>
    <linearGradient id="stg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="ste_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="55%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#stc_${mode})">
    <rect width="640" height="236" fill="url(#stbg_${mode})" />
    <rect x="16" y="16" width="608" height="204" rx="22" fill="url(#stg_${mode})" stroke="url(#ste_${mode})" stroke-width="1.3" />
    <line x1="320" y1="36" x2="320" y2="200" stroke="${p.divider}" />
    <line x1="42" y1="118" x2="598" y2="118" stroke="${p.divider}" />
${nodes}
  </g>
</svg>
`;
}

export function renderLanguagesSvg(languages = [], mode = 'dark') {
  const p = themePalette(mode);
  const safe = languages.length > 0 ? languages.slice(0, 6) : [{ name: 'TypeScript', percent: 100, color: '#3b82f6' }];

  const barX = 40;
  const barW = 560;
  let curX = barX;
  const segments = safe
    .map((lang) => {
      const w = Math.max(4, (lang.percent / 100) * barW);
      const seg = `<rect x="${curX.toFixed(1)}" y="74" width="${w.toFixed(1)}" height="18" fill="${lang.color}" />`;
      curX += w;
      return seg;
    })
    .join('\n      ');

  const legend = safe
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 40 + col * 290;
      const y = 132 + row * 34;
      return `    <circle cx="${x + 7}" cy="${y - 5}" r="6" fill="${lang.color}" />
    <text x="${x + 22}" y="${y}" class="sans" font-size="16" font-weight="600" fill="${p.title}">${escXml(lang.name)}</text>
    <text x="${x + 266}" y="${y}" text-anchor="end" class="mono" font-size="15" font-weight="500" fill="${p.muted}">${lang.percent.toFixed(1)}%</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="232" viewBox="0 0 640 232" role="img" aria-label="Language breakdown across all repositories">
  <defs>
    <clipPath id="lgc_${mode}"><rect width="640" height="232" rx="26" /></clipPath>
    <clipPath id="lgbar_${mode}"><rect x="${barX}" y="74" width="${barW}" height="18" rx="9" /></clipPath>
    <linearGradient id="lgbg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="100%" stop-color="${p.bgB}" />
    </linearGradient>
    <linearGradient id="lgg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="lge_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="55%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#lgc_${mode})">
    <rect width="640" height="232" fill="url(#lgbg_${mode})" />
    <rect x="16" y="16" width="608" height="200" rx="22" fill="url(#lgg_${mode})" stroke="url(#lge_${mode})" stroke-width="1.3" />
    <text x="40" y="54" class="sans" font-size="14" font-weight="700" letter-spacing="0.8" fill="${p.accent}">LANGUAGE BREAKDOWN</text>
    <text x="600" y="54" text-anchor="end" class="mono" font-size="12.5" fill="${p.muted}">All public repos</text>
    <g clip-path="url(#lgbar_${mode})">
      <rect x="${barX}" y="74" width="${barW}" height="18" fill="${p.divider}" />
      ${segments}
    </g>
${legend}
  </g>
</svg>
`;
}

export function renderActivitySvg(days = [], milestones = {}, mode = 'dark') {
  const p = themePalette(mode);
  const recent = days.slice(-90);
  const values = recent.length > 0 ? recent.map((d) => Number(d.count || 0)) : Array(30).fill(0);
  const maxVal = Math.max(1, ...values);
  const chartX = 36;
  const chartY = 66;
  const chartW = 568;
  const chartH = 92;

  const points = values.map((val, idx) => {
    const x = chartX + (idx / Math.max(1, values.length - 1)) * chartW;
    const y = chartY + chartH - (val / maxVal) * chartH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });
  const linePath = points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`).join(' ');
  const areaPath = `${linePath} L${chartX + chartW},${chartY + chartH} L${chartX},${chartY + chartH} Z`;
  const lastPt = points[points.length - 1] || [chartX + chartW, chartY + chartH];

  const items = [
    { label: '90-Day Total', value: String(milestones.total90 ?? values.reduce((a, b) => a + b, 0)) },
    { label: 'Longest Streak', value: `${milestones.longestStreak ?? 0}d` },
    { label: 'Best Day', value: milestones.bestDay || '—' },
    { label: 'Busiest Month', value: milestones.busiestMonth || '—' },
  ];

  const milestoneNodes = items
    .map((item, idx) => {
      const cx = 80 + idx * 160;
      return `    <text x="${cx}" y="200" text-anchor="middle" class="sans" font-size="12" fill="${p.muted}">${escXml(item.label)}</text>
    <text x="${cx}" y="222" text-anchor="middle" class="mono" font-size="17" font-weight="700" fill="${p.title}">${escXml(item.value)}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="252" viewBox="0 0 640 252" role="img" aria-label="90-day coding activity sparkline and milestones">
  <defs>
    <clipPath id="acc_${mode}"><rect width="640" height="252" rx="26" /></clipPath>
    <linearGradient id="acbg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="100%" stop-color="${p.bgB}" />
    </linearGradient>
    <linearGradient id="acg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="ace_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="55%" stop-color="${p.edgeB}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <linearGradient id="acfill_${mode}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="${p.isDark ? '0.45' : '0.32'}" />
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#acc_${mode})">
    <rect width="640" height="252" fill="url(#acbg_${mode})" />
    <rect x="16" y="16" width="608" height="220" rx="22" fill="url(#acg_${mode})" stroke="url(#ace_${mode})" stroke-width="1.3" />
    <text x="36" y="48" class="sans" font-size="14" font-weight="700" letter-spacing="0.8" fill="${p.accent}">90-DAY ACTIVITY</text>
    <text x="604" y="48" text-anchor="end" class="mono" font-size="12.5" fill="${p.muted}">Peak ${maxVal}/day</text>
    <line x1="${chartX}" y1="${chartY + chartH}" x2="${chartX + chartW}" y2="${chartY + chartH}" stroke="${p.divider}" />
    <path d="${areaPath}" fill="url(#acfill_${mode})" />
    <path d="${linePath}" fill="none" stroke="${p.accent}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />
    <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="4.5" fill="${p.title}" stroke="${p.accent}" stroke-width="2" />
    <line x1="36" y1="178" x2="604" y2="178" stroke="${p.divider}" />
${milestoneNodes}
  </g>
</svg>
`;
}

export function renderSnakeSvg(days = [], total = 0, longestStreak = 0, mode = 'dark') {
  const p = themePalette(mode);
  const gridPalette = p.isDark
    ? ['#142038', '#1d4ed8', '#2563eb', '#60a5fa', '#e0f2fe']
    : ['#dbeafe', '#93c5fd', '#60a5fa', '#2563eb', '#1e3a8a'];
  const snakeHead = p.isDark ? '#ffffff' : '#0f172a';
  const snakeTail = p.isDark ? ['#bae6fd', '#7dd3fc', '#60a5fa'] : ['#3b82f6', '#60a5fa', '#93c5fd'];

  // Use last 36 weeks (252 days) so squares are BIG & legible on mobile phones!
  const weeks = 36;
  const need = weeks * 7;
  const padded = days.slice(-need);
  while (padded.length < need) padded.unshift({ count: 0, level: 0 });

  const cell = 12.5;
  const gap = 3.5;
  const pitch = cell + gap;
  const gridWidth = weeks * pitch - gap;
  const offsetX = Math.round((640 - gridWidth) / 2);
  const offsetY = 28;

  const rects = [];
  for (let w = 0; w < weeks; w += 1) {
    for (let d = 0; d < 7; d += 1) {
      const item = padded[w * 7 + d];
      const lvl = Math.min(4, Math.max(0, Number(item?.level ?? 0)));
      rects.push(
        `<rect x="${(w * pitch).toFixed(1)}" y="${(d * pitch).toFixed(1)}" width="${cell}" height="${cell}" rx="2.8" fill="${gridPalette[lvl]}" />`,
      );
    }
  }

  const maxWalkX = ((weeks - 1) * pitch).toFixed(1);
  const walkPath = `0,0; ${maxWalkX},0; ${maxWalkX},${(2 * pitch).toFixed(1)}; 0,${(2 * pitch).toFixed(1)}; 0,${(4 * pitch).toFixed(1)}; ${maxWalkX},${(4 * pitch).toFixed(1)}; ${maxWalkX},${(6 * pitch).toFixed(1)}; 0,${(6 * pitch).toFixed(1)}; 0,0`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="178" viewBox="0 0 640 178" role="img" aria-label="GitHub contribution snake (${mode} mode)">
  <defs>
    <clipPath id="snk_${mode}"><rect width="640" height="178" rx="24" /></clipPath>
    <linearGradient id="snkbg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgA}" />
      <stop offset="100%" stop-color="${p.bgB}" />
    </linearGradient>
    <linearGradient id="snkg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassA}" />
      <stop offset="100%" stop-color="${p.glassB}" />
    </linearGradient>
    <linearGradient id="snke_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.edgeA}" />
      <stop offset="100%" stop-color="${p.edgeC}" />
    </linearGradient>
    <filter id="glow_${mode}" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="2.4" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <style>
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#snk_${mode})">
    <rect width="640" height="178" fill="url(#snkbg_${mode})" />
    <rect x="14" y="14" width="612" height="150" rx="18" fill="url(#snkg_${mode})" stroke="url(#snke_${mode})" stroke-width="1.2" />
    <g transform="translate(${offsetX}, ${offsetY})">
      ${rects.join('\n      ')}
      <g ${p.isDark ? `filter="url(#glow_${mode})"` : ''}>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeTail[2]}" opacity="0.38">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="16s" repeatCount="indefinite" begin="0.45s" />
        </rect>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeTail[1]}" opacity="0.62">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="16s" repeatCount="indefinite" begin="0.30s" />
        </rect>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeTail[0]}" opacity="0.86">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="16s" repeatCount="indefinite" begin="0.15s" />
        </rect>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeHead}">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="16s" repeatCount="indefinite" begin="0s" />
        </rect>
      </g>
    </g>
    <text x="320" y="156" text-anchor="middle" class="mono" font-size="12.5" fill="${p.muted}">${escXml(`${total} contributions (1y)  ·  Longest streak ${longestStreak} days`)}</text>
  </g>
</svg>
`;
}

export function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
