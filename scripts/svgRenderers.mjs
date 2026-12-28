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

function wrapLines(text, maxChars = 34, maxLines = 3) {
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

export function buildDynamicMarqueeTerms(repos = []) {
  const counts = new Map();
  for (const repo of repos) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) || 0) + 3);
    }
    if (Array.isArray(repo.topics)) {
      for (const topic of repo.topics) {
        const label = String(topic).trim();
        if (label) counts.set(label, (counts.get(label) || 0) + 1);
      }
    }
  }
  const ranked = [...counts.entries()]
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
    'Tailwind CSS',
    'Technical SEO',
  ];

  const seen = new Set();
  const merged = [];
  for (const item of [...ranked, ...baseline]) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
    if (merged.length >= 22) break;
  }
  return merged;
}

export function renderHeroSvg({
  name = 'Vighnesh Salvi',
  handle = '@tricticle',
  location = 'Vapi, Gujarat, India',
  publicRepos = 0,
  totalStars = 0,
  contributionsTotal = 0,
  topLanguage = 'TypeScript',
  latestRepo = null,
}) {
  const line1 = `${publicRepos} public repos · ${totalStars} stars · ${contributionsTotal} contributions (1y)`;
  const line2 = latestRepo
    ? truncate(`Latest push: ${latestRepo.name} · ${latestRepo.latestCommit?.message || relativeDate(latestRepo.pushed_at)}`, 64)
    : 'MERN & Next.js · TypeScript · Drizzle ORM · Neon PostgreSQL';
  const line3 = `Top stack: ${topLanguage} · Docker & CI/CD · 36+ production websites shipped`;
  const line4 = 'Technical SEO · GEO · AEO · Generative AI & Digital Marketing';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="330" viewBox="0 0 900 330" role="img" aria-label="${escXml(name)} — Full Stack Web Developer">
  <defs>
    <clipPath id="heroClip"><rect x="0" y="0" width="900" height="330" rx="28" /></clipPath>
    <clipPath id="cardClip"><rect x="24" y="24" width="852" height="282" rx="24" /></clipPath>
    <linearGradient id="bgBase" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050914" />
      <stop offset="48%" stop-color="#0a1630" />
      <stop offset="100%" stop-color="#060c1a" />
    </linearGradient>
    <radialGradient id="orbBlue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.72" />
      <stop offset="55%" stop-color="#1d4ed8" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#1d4ed8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orbCyan" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.46" />
      <stop offset="55%" stop-color="#0284c7" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#0284c7" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orbIris" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#818cf8" stop-opacity="0.44" />
      <stop offset="60%" stop-color="#4338ca" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#4338ca" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orbPearl" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde68a" stop-opacity="0.22" />
      <stop offset="55%" stop-color="#93c5fd" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="glassFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14" />
      <stop offset="42%" stop-color="#e0f2fe" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.09" />
    </linearGradient>
    <linearGradient id="glassEdge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.58" />
      <stop offset="28%" stop-color="#bae6fd" stop-opacity="0.24" />
      <stop offset="65%" stop-color="#ffffff" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.34" />
    </linearGradient>
    <linearGradient id="rimHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="22%" stop-color="#ffffff" stop-opacity="0.7" />
      <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.38" />
      <stop offset="78%" stop-color="#ffffff" stop-opacity="0.58" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="sheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.08" />
      <stop offset="50%" stop-color="#e0f2fe" stop-opacity="0.18" />
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="titleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="52%" stop-color="#e0f2fe" />
      <stop offset="100%" stop-color="#bfdbfe" />
    </linearGradient>
    <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.04" />
      <stop offset="35%" stop-color="#bae6fd" stop-opacity="0.28" />
      <stop offset="70%" stop-color="#818cf8" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02" />
    </linearGradient>
    <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="24" />
    </filter>
    <filter id="ribbonBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
      .line { opacity: 0; transform: translateY(8px); }
      .l1 { animation: cycleLine 16s cubic-bezier(0.16, 1, 0.3, 1) 0s infinite; }
      .l2 { animation: cycleLine 16s cubic-bezier(0.16, 1, 0.3, 1) 4s infinite; }
      .l3 { animation: cycleLine 16s cubic-bezier(0.16, 1, 0.3, 1) 8s infinite; }
      .l4 { animation: cycleLine 16s cubic-bezier(0.16, 1, 0.3, 1) 12s infinite; }
      @keyframes cycleLine {
        0%   { opacity: 0; transform: translateY(8px); }
        4%   { opacity: 1; transform: translateY(0px); }
        21%  { opacity: 1; transform: translateY(0px); }
        26%  { opacity: 0; transform: translateY(-7px); }
        100% { opacity: 0; transform: translateY(-7px); }
      }
      @keyframes caretBlink {
        0%, 49% { opacity: 1; }
        50%, 100% { opacity: 0.15; }
      }
      .caret { animation: caretBlink 1.1s steps(1, end) infinite; }
      @media (prefers-reduced-motion: reduce) {
        .l1 { opacity: 1 !important; transform: none !important; animation: none !important; }
        .l2, .l3, .l4 { opacity: 0 !important; animation: none !important; }
        .caret { animation: none !important; }
      }
    </style>
  </defs>
  <g clip-path="url(#heroClip)">
    <rect width="900" height="330" fill="url(#bgBase)" />
    <g filter="url(#softBlur)">
      <circle cx="210" cy="80" r="190" fill="url(#orbBlue)">
        <animateTransform attributeName="transform" type="translate" values="0,0; 55,22; -18,12; 0,0" dur="18s" repeatCount="indefinite" />
      </circle>
      <circle cx="720" cy="115" r="175" fill="url(#orbCyan)">
        <animateTransform attributeName="transform" type="translate" values="0,0; -48,28; 16,-14; 0,0" dur="22s" repeatCount="indefinite" />
      </circle>
      <circle cx="620" cy="285" r="155" fill="url(#orbIris)">
        <animateTransform attributeName="transform" type="translate" values="0,0; -35,-24; 22,-8; 0,0" dur="20s" repeatCount="indefinite" />
      </circle>
      <circle cx="340" cy="270" r="145" fill="url(#orbPearl)">
        <animateTransform attributeName="transform" type="translate" values="0,0; 38,-18; -12,10; 0,0" dur="24s" repeatCount="indefinite" />
      </circle>
    </g>
    <path d="M-40,255 C160,120 340,340 560,165 C700,55 810,145 940,68" fill="none" stroke="url(#ribbonGrad)" stroke-width="26" stroke-linecap="round" filter="url(#ribbonBlur)">
      <animate attributeName="d" dur="14s" repeatCount="indefinite" values="M-40,255 C160,120 340,340 560,165 C700,55 810,145 940,68; M-40,235 C180,150 360,310 570,150 C710,40 820,165 940,86; M-40,255 C160,120 340,340 560,165 C700,55 810,145 940,68" />
    </path>
    <path d="M-40,255 C160,120 340,340 560,165 C700,55 810,145 940,68" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.2">
      <animate attributeName="d" dur="14s" repeatCount="indefinite" values="M-40,255 C160,120 340,340 560,165 C700,55 810,145 940,68; M-40,235 C180,150 360,310 570,150 C710,40 820,165 940,86; M-40,255 C160,120 340,340 560,165 C700,55 810,145 940,68" />
    </path>
    <g clip-path="url(#cardClip)">
      <rect x="24" y="24" width="852" height="282" rx="24" fill="url(#glassFill)" />
      <rect x="-320" y="0" width="260" height="360" fill="url(#sheenGrad)" transform="skewX(-18)">
        <animateTransform attributeName="transform" type="translate" values="-280,0; 1180,0; 1180,0" keyTimes="0;0.42;1" dur="9s" repeatCount="indefinite" additive="sum" />
      </rect>
    </g>
    <rect x="24" y="24" width="852" height="282" rx="24" fill="none" stroke="url(#glassEdge)" stroke-width="1.35" />
    <line x1="76" y1="25" x2="824" y2="25" stroke="url(#rimHighlight)" stroke-width="1.4" />
    <g transform="translate(742, 165)">
      <circle r="76" fill="#ffffff" fill-opacity="0.04" stroke="#bae6fd" stroke-opacity="0.24" stroke-width="1.1" />
      <circle r="54" fill="#60a5fa" fill-opacity="0.07" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1" />
      <circle r="30" fill="#e0f2fe" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1" />
      <text x="0" y="7" text-anchor="middle" class="mono" font-size="18" font-weight="600" fill="#e0f2fe" fill-opacity="0.9">&lt;/&gt;</text>
      <circle cx="0" cy="-76" r="3.5" fill="#e0f2fe" fill-opacity="0.9">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="14s" repeatCount="indefinite" />
      </circle>
      <circle cx="54" cy="0" r="2.5" fill="#93c5fd" fill-opacity="0.8">
        <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="10s" repeatCount="indefinite" />
      </circle>
    </g>
    <text x="64" y="88" class="sans" font-size="13.5" font-weight="500" letter-spacing="0.3" fill="#bae6fd" fill-opacity="0.95">${escXml(handle)}  ·  ${escXml(location)}  ·  Full Stack Web Developer</text>
    <text x="62" y="158" class="sans" font-size="56" font-weight="700" letter-spacing="-1.6" fill="url(#titleGrad)">${escXml(name)}</text>
    <rect x="64" y="182" width="568" height="40" rx="12" fill="#ffffff" fill-opacity="0.06" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" />
    <g class="mono" font-size="13.5" font-weight="500" fill="#e0f2fe">
      <text x="82" y="207" class="line l1">${escXml(line1)}</text>
      <text x="82" y="207" class="line l2">${escXml(line2)}</text>
      <text x="82" y="207" class="line l3">${escXml(line3)}</text>
      <text x="82" y="207" class="line l4">${escXml(line4)}</text>
    </g>
    <rect x="614" y="195" width="2.5" height="15" rx="1" fill="#93c5fd" class="caret" />
    <text x="64" y="264" class="sans" font-size="13.5" font-weight="400" fill="#cbd5e1" fill-opacity="0.92">Building fast, secure full-stack web apps with Next.js, Node.js, PostgreSQL, MongoDB &amp; Docker.</text>
  </g>
</svg>
`;
}

export function renderMarqueeSvg(terms = []) {
  const safeTerms = terms.length > 0 ? terms : buildDynamicMarqueeTerms([]);
  const line = `${safeTerms.join('   ·   ')}   ·   `;
  const estimatedWidth = Math.max(1200, Math.round(line.length * 7.6));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="62" viewBox="0 0 900 62" role="img" aria-label="Dynamic tech stack marquee">
  <defs>
    <clipPath id="railClip"><rect x="1" y="1" width="898" height="60" rx="20" /></clipPath>
    <linearGradient id="railBg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#071022" />
      <stop offset="50%" stop-color="#0e1e3f" />
      <stop offset="100%" stop-color="#071022" />
    </linearGradient>
    <linearGradient id="railGlass" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14" />
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.04" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.08" />
    </linearGradient>
    <linearGradient id="railEdge" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.18" />
      <stop offset="25%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.22" />
      <stop offset="75%" stop-color="#ffffff" stop-opacity="0.38" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.18" />
    </linearGradient>
    <linearGradient id="fadeLeft" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#071022" stop-opacity="1" />
      <stop offset="100%" stop-color="#071022" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="fadeRight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#071022" stop-opacity="0" />
      <stop offset="100%" stop-color="#071022" stop-opacity="1" />
    </linearGradient>
    <style>
      .label { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 500; fill: #e0f2fe; letter-spacing: 0.25px; }
      @media (prefers-reduced-motion: reduce) { .track { transform: translateX(0) !important; } }
    </style>
  </defs>
  <g clip-path="url(#railClip)">
    <rect width="900" height="62" fill="url(#railBg)" />
    <rect width="900" height="62" fill="url(#railGlass)" />
    <g class="track">
      <text x="0" y="36" class="label" xml:space="preserve">${escXml(line)}</text>
      <text x="${estimatedWidth}" y="36" class="label" xml:space="preserve">${escXml(line)}</text>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="-${estimatedWidth} 0" dur="34s" repeatCount="indefinite" />
    </g>
    <rect x="0" y="0" width="76" height="62" fill="url(#fadeLeft)" />
    <rect x="824" y="0" width="76" height="62" fill="url(#fadeRight)" />
  </g>
  <rect x="1" y="1" width="898" height="60" rx="20" fill="none" stroke="url(#railEdge)" stroke-width="1.25" />
</svg>
`;
}

export function renderExperienceSvg(syncedAt = '') {
  const stamp = syncedAt ? `Synced ${syncedAt}` : 'Auto-synced via GitHub Actions';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="340" viewBox="0 0 900 340" role="img" aria-label="Experience, Education, and Certifications">
  <defs>
    <clipPath id="expClip"><rect x="0" y="0" width="900" height="340" rx="24" /></clipPath>
    <linearGradient id="expBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060c1b" />
      <stop offset="55%" stop-color="#0c1936" />
      <stop offset="100%" stop-color="#070e20" />
    </linearGradient>
    <radialGradient id="expGlow1" cx="15%" cy="15%" r="55%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="expGlow2" cx="88%" cy="85%" r="50%">
      <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#67e8f9" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="panelFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.09" />
      <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="panelEdge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.28" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#expClip)">
    <rect width="900" height="340" fill="url(#expBg)" />
    <rect width="900" height="340" fill="url(#expGlow1)" />
    <rect width="900" height="340" fill="url(#expGlow2)" />
    <rect x="20" y="20" width="548" height="300" rx="20" fill="url(#panelFill)" stroke="url(#panelEdge)" stroke-width="1.15" />
    <text x="44" y="54" class="sans" font-size="13" font-weight="600" letter-spacing="0.8" fill="#93c5fd">EXPERIENCE</text>
    <text x="544" y="53" text-anchor="end" class="mono" font-size="10" fill="#64748b">${escXml(stamp)}</text>
    <text x="44" y="88" class="sans" font-size="18" font-weight="600" fill="#f8fafc">VELoop Rewards</text>
    <text x="544" y="86" text-anchor="end" class="mono" font-size="11.5" fill="#bae6fd">Nov 2026 – Dec 2026</text>
    <text x="44" y="108" class="sans" font-size="12.5" font-weight="500" fill="#94a3b8">Full Stack Development Intern · Remote</text>
    <text x="44" y="131" class="sans" font-size="12.5" fill="#cbd5e1">Built Apple Worm Adventure (55 levels, wallet, daily challenge, admin</text>
    <text x="44" y="149" class="sans" font-size="12.5" fill="#cbd5e1">analytics) with Next.js, React, TypeScript, Drizzle ORM &amp; Neon PostgreSQL.</text>
    <text x="44" y="169" class="sans" font-size="12.5" fill="#cbd5e1">Added atomic transactions, HMAC-SHA256 tokens, idempotency &amp; audit logs.</text>
    <line x1="44" y1="191" x2="544" y2="191" stroke="#ffffff" stroke-opacity="0.1" />
    <text x="44" y="220" class="sans" font-size="18" font-weight="600" fill="#f8fafc">Softweb</text>
    <text x="544" y="218" text-anchor="end" class="mono" font-size="11.5" fill="#bae6fd">Mar 2025 – Oct 2026</text>
    <text x="44" y="240" class="sans" font-size="12.5" font-weight="500" fill="#94a3b8">Full Stack Web Developer · Vapi, Gujarat</text>
    <text x="44" y="263" class="sans" font-size="12.5" fill="#cbd5e1">Shipped 36+ production websites across manufacturing, logistics &amp; retail.</text>
    <text x="44" y="281" class="sans" font-size="12.5" fill="#cbd5e1">Standardized Docker &amp; CI/CD pipelines across dev, staging &amp; prod.</text>
    <text x="44" y="299" class="sans" font-size="12.5" fill="#cbd5e1">Led Technical SEO, GEO, AEO &amp; Google Business Profile optimization.</text>
    <rect x="588" y="20" width="292" height="300" rx="20" fill="url(#panelFill)" stroke="url(#panelEdge)" stroke-width="1.15" />
    <text x="612" y="54" class="sans" font-size="13" font-weight="600" letter-spacing="0.8" fill="#93c5fd">EDUCATION</text>
    <text x="612" y="88" class="sans" font-size="17" font-weight="600" fill="#f8fafc">BCA · Computer Applications</text>
    <text x="612" y="110" class="sans" font-size="12.5" fill="#cbd5e1">Veer Narmad South Gujarat University</text>
    <text x="612" y="129" class="mono" font-size="11.5" fill="#bae6fd">Vapi, Gujarat · Mar 2024</text>
    <line x1="612" y1="158" x2="856" y2="158" stroke="#ffffff" stroke-opacity="0.1" />
    <text x="612" y="188" class="sans" font-size="13" font-weight="600" letter-spacing="0.8" fill="#93c5fd">CERTIFICATIONS</text>
    <text x="612" y="220" class="sans" font-size="14" font-weight="600" fill="#f8fafc">Graphic Design Certification</text>
    <text x="612" y="239" class="sans" font-size="12" fill="#94a3b8">VNSGU · Apr 2024</text>
    <text x="612" y="274" class="sans" font-size="14" font-weight="600" fill="#f8fafc">Digital Marketing &amp; Gen AI</text>
    <text x="612" y="293" class="sans" font-size="12" fill="#94a3b8">Skill Nation</text>
  </g>
</svg>
`;
}

export function renderTopProjectsSvg(topRepos = []) {
  const glowIds = ['g1', 'g2', 'g3'];
  const accentColors = ['#7dd3fc', '#a5b4fc', '#93c5fd'];

  const cards = topRepos
    .slice(0, 3)
    .map((repo, idx) => {
      const x = 18 + idx * 293;
      const descLines = wrapLines(repo.description || 'Open-source repository on GitHub.', 33, 3);
      const descSvg = descLines
        .map(
          (line, lIdx) =>
            `      <text x="22" y="${116 + lIdx * 18}" class="sans" font-size="12" fill="#cbd5e1">${escXml(line)}</text>`,
        )
        .join('\n');
      const lang = escXml(repo.language || 'Code');
      const statsLine = escXml(
        `${lang} · ★ ${repo.stargazers_count ?? 0} · ⑂ ${repo.forks_count ?? 0} · ${relativeDate(repo.pushed_at)}`,
      );

      return `    <g transform="translate(${x}, 20)">
      <rect width="278" height="220" rx="20" fill="url(#${glowIds[idx % 3]})" />
      <rect width="278" height="220" rx="20" fill="url(#cardGlass)" stroke="url(#cardStroke)" stroke-width="1.2" />
      <text x="22" y="38" class="mono" font-size="10.5" fill="${accentColors[idx % 3]}">0${idx + 1} · TOP STARRED</text>
      <text x="22" y="70" class="sans" font-size="19" font-weight="700" fill="#ffffff">${escXml(truncate(repo.name, 20))}</text>
      <text x="22" y="90" class="mono" font-size="11" fill="#bae6fd">${escXml(relativeDate(repo.pushed_at))}</text>
${descSvg}
      <line x1="22" y1="178" x2="256" y2="178" stroke="#ffffff" stroke-opacity="0.12" />
      <text x="22" y="199" class="mono" font-size="10.5" fill="${accentColors[idx % 3]}">${statsLine}</text>
    </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="260" viewBox="0 0 900 260" role="img" aria-label="Dynamic top projects showcase">
  <defs>
    <clipPath id="tpClip"><rect x="0" y="0" width="900" height="260" rx="24" /></clipPath>
    <linearGradient id="tpBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050a16" />
      <stop offset="100%" stop-color="#09152e" />
    </linearGradient>
    <radialGradient id="g1" cx="20%" cy="10%" r="70%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34" />
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="g2" cx="20%" cy="10%" r="70%">
      <stop offset="0%" stop-color="#818cf8" stop-opacity="0.36" />
      <stop offset="100%" stop-color="#818cf8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="g3" cx="20%" cy="10%" r="70%">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#60a5fa" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="cardGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="cardStroke" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48" />
      <stop offset="55%" stop-color="#bae6fd" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.32" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#tpClip)">
    <rect width="900" height="260" fill="url(#tpBg)" />
${cards}
  </g>
</svg>
`;
}

export function renderRecentReposSvg(recentRepos = []) {
  const positions = [
    { x: 18, y: 18 },
    { x: 458, y: 18 },
    { x: 18, y: 140 },
    { x: 458, y: 140 },
  ];

  const cards = recentRepos
    .slice(0, 4)
    .map((repo, idx) => {
      const pos = positions[idx];
      const name = escXml(truncate(repo.name, 24));
      const lang = escXml(repo.language || 'Code');
      const commit = repo.latestCommit;
      const commitMsg = escXml(
        truncate(commit?.message || repo.description || 'Latest push synced from GitHub.', 52),
      );
      const changedFiles = commit?.topFiles?.length
        ? truncate(
            commit.filesChanged > commit.topFiles.length
              ? `${commit.topFiles.join(', ')} +${commit.filesChanged - commit.topFiles.length} more`
              : commit.topFiles.join(', '),
            44,
          )
        : 'repository files';
      const diffStats = commit
        ? `+${commit.additions} / -${commit.deletions} · ${commit.sha} · ${relativeDate(commit.date || repo.pushed_at)}`
        : `pushed ${relativeDate(repo.pushed_at)}`;

      return `    <g transform="translate(${pos.x}, ${pos.y})">
      <rect width="424" height="108" rx="16" fill="url(#rrCard)" stroke="url(#rrEdge)" stroke-width="1.15" />
      <text x="20" y="30" class="sans" font-size="15.5" font-weight="600" fill="#ffffff">${name}</text>
      <text x="404" y="29" text-anchor="end" class="mono" font-size="11" fill="#7dd3fc">${lang}</text>
      <text x="20" y="54" class="sans" font-size="12" fill="#e2e8f0">${commitMsg}</text>
      <text x="20" y="76" class="mono" font-size="10.5" fill="#93c5fd">${escXml(changedFiles)}</text>
      <text x="20" y="94" class="mono" font-size="10.5" fill="#94a3b8">${escXml(diffStats)}</text>
    </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="266" viewBox="0 0 900 266" role="img" aria-label="Recently updated code and commits">
  <defs>
    <clipPath id="rrClip"><rect x="0" y="0" width="900" height="266" rx="24" /></clipPath>
    <linearGradient id="rrBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050a16" />
      <stop offset="100%" stop-color="#0b1732" />
    </linearGradient>
    <linearGradient id="rrCard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.09" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="rrEdge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="55%" stop-color="#bae6fd" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.28" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#rrClip)">
    <rect width="900" height="266" fill="url(#rrBg)" />
${cards}
  </g>
</svg>
`;
}

export function renderStatsSvg({
  publicRepos = 0,
  totalStars = 0,
  contributionsTotal = 0,
  currentStreak = 0,
}) {
  const cells = [
    { label: 'Public Repos', value: String(publicRepos), color: '#ffffff' },
    { label: 'Stars Earned', value: String(totalStars), color: '#e0f2fe' },
    { label: 'Contributions (1y)', value: String(contributionsTotal), color: '#bae6fd' },
    { label: 'Current Streak', value: `${currentStreak}d`, color: '#7dd3fc' },
  ];

  const textNodes = cells
    .map((cell, idx) => {
      const cx = idx * 218 + 109;
      return `      <text x="${cx}" y="40" text-anchor="middle" class="sans" font-size="11.5" font-weight="500" fill="#94a3b8">${escXml(cell.label)}</text>
      <text x="${cx}" y="76" text-anchor="middle" class="mono" font-size="30" font-weight="600" fill="${cell.color}">${escXml(cell.value)}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="128" viewBox="0 0 900 128" role="img" aria-label="Dynamic developer metrics summary">
  <defs>
    <clipPath id="stClip"><rect x="0" y="0" width="900" height="128" rx="24" /></clipPath>
    <linearGradient id="stBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060c1b" />
      <stop offset="50%" stop-color="#0d1c3b" />
      <stop offset="100%" stop-color="#060c1b" />
    </linearGradient>
    <linearGradient id="stGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.04" />
    </linearGradient>
    <linearGradient id="stEdge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.46" />
      <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.3" />
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    </style>
  </defs>
  <g clip-path="url(#stClip)">
    <rect width="900" height="128" fill="url(#stBg)" />
    <rect x="14" y="14" width="872" height="100" rx="20" fill="url(#stGlass)" stroke="url(#stEdge)" stroke-width="1.2" />
    <g transform="translate(14, 14)">
      <line x1="218" y1="22" x2="218" y2="78" stroke="#ffffff" stroke-opacity="0.12" />
      <line x1="436" y1="22" x2="436" y2="78" stroke="#ffffff" stroke-opacity="0.12" />
      <line x1="654" y1="22" x2="654" y2="78" stroke="#ffffff" stroke-opacity="0.12" />
${textNodes}
    </g>
  </g>
</svg>
`;
}

export function renderSnakeSvg(days = [], total = 0, longestStreak = 0, mode = 'dark') {
  const isDark = mode === 'dark';
  const palette = isDark
    ? ['#142038', '#1d4ed8', '#2563eb', '#60a5fa', '#e0f2fe']
    : ['#dbeafe', '#93c5fd', '#60a5fa', '#2563eb', '#1e3a8a'];
  const bgStart = isDark ? '#050914' : '#f0f6ff';
  const bgEnd = isDark ? '#0b1732' : '#e2eeff';
  const frameFill = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.75)';
  const frameStroke = isDark ? 'rgba(186,230,253,0.28)' : 'rgba(59,130,246,0.3)';
  const labelColor = isDark ? '#94a3b8' : '#475569';
  const snakeHead = isDark ? '#ffffff' : '#0f172a';
  const snakeTail = isDark ? ['#bae6fd', '#7dd3fc', '#60a5fa'] : ['#3b82f6', '#60a5fa', '#93c5fd'];

  // Ensure exactly 52 weeks x 7 days
  const padded = days.slice(-364);
  while (padded.length < 364) {
    padded.unshift({ count: 0, level: 0 });
  }

  const cell = 12;
  const gap = 3.5;
  const pitch = cell + gap;
  const gridWidth = 52 * pitch - gap;
  const offsetX = Math.round((900 - gridWidth) / 2);
  const offsetY = 28;

  const rects = [];
  for (let w = 0; w < 52; w += 1) {
    for (let d = 0; d < 7; d += 1) {
      const item = padded[w * 7 + d];
      const lvl = Math.min(4, Math.max(0, Number(item?.level ?? 0)));
      const x = (w * pitch).toFixed(1);
      const y = (d * pitch).toFixed(1);
      rects.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.6" fill="${palette[lvl]}" />`);
    }
  }

  const maxWalkX = (51 * pitch).toFixed(1);
  const walkPath = `0,0; ${maxWalkX},0; ${maxWalkX},${(2 * pitch).toFixed(1)}; 0,${(2 * pitch).toFixed(1)}; 0,${(4 * pitch).toFixed(1)}; ${maxWalkX},${(4 * pitch).toFixed(1)}; ${maxWalkX},${(6 * pitch).toFixed(1)}; 0,${(6 * pitch).toFixed(1)}; 0,0`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="176" viewBox="0 0 900 176" role="img" aria-label="Live GitHub contribution snake (${mode} mode)">
  <defs>
    <clipPath id="snk_${mode}"><rect x="0" y="0" width="900" height="176" rx="22" /></clipPath>
    <linearGradient id="snkBg_${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgStart}" />
      <stop offset="100%" stop-color="${bgEnd}" />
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
    <rect width="900" height="176" fill="url(#snkBg_${mode})" />
    <rect x="14" y="14" width="872" height="148" rx="18" fill="${frameFill}" stroke="${frameStroke}" stroke-width="1.1" />
    <g transform="translate(${offsetX}, ${offsetY})">
      ${rects.join('\n      ')}
      <g ${isDark ? `filter="url(#glow_${mode})"` : ''}>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeTail[2]}" opacity="0.38">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="18s" repeatCount="indefinite" begin="0.45s" />
        </rect>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeTail[1]}" opacity="0.62">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="18s" repeatCount="indefinite" begin="0.30s" />
        </rect>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeTail[0]}" opacity="0.86">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="18s" repeatCount="indefinite" begin="0.15s" />
        </rect>
        <rect width="${cell}" height="${cell}" rx="3" fill="${snakeHead}">
          <animateTransform attributeName="transform" type="translate" values="${walkPath}" dur="18s" repeatCount="indefinite" begin="0s" />
        </rect>
      </g>
    </g>
    <text x="450" y="152" text-anchor="middle" class="mono" font-size="10.5" fill="${labelColor}">${escXml(`${total} contributions in the last year  ·  Longest streak ${longestStreak} days`)}</text>
  </g>
</svg>
`;
}

export function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
