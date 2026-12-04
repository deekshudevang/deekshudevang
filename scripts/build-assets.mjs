#!/usr/bin/env node
/**
 * Single-source SVG + recent-activity compiler for deekshudevang GitHub profile.
 * Generates self-hosted dark & light SVGs from tokens.json + data/*.json
 * with zero external requests inside SVGs and full prefers-reduced-motion support.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(".");
const ASSETS = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS, { recursive: true });

const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, "tokens.json"), "utf8"));
const socials = JSON.parse(fs.readFileSync(path.join(ROOT, "data/socials.json"), "utf8"));
const projects = JSON.parse(fs.readFileSync(path.join(ROOT, "data/projects.json"), "utf8"));
const activity = JSON.parse(fs.readFileSync(path.join(ROOT, "data/activity.json"), "utf8"));

const SANS = tokens.typography.sans;
const MONO = tokens.typography.mono;
const EASE = tokens.motion.ease;

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const writeSvg = (name, svg) => {
  fs.writeFileSync(path.join(ASSETS, name), svg.trim() + "\n", "utf8");
};

const TECH_COLORS = {
  Kotlin: "#a78bfa",
  Compose: "#38bdf8",
  TypeScript: "#38bdf8",
  JavaScript: "#eab308",
  Python: "#3b82f6",
  "C++": "#ec4899",
  "C++17": "#ec4899",
  C: "#94a3b8",
  Rust: "#fb923c",
  Java: "#f59e0b",
  React: "#38bdf8",
  FastAPI: "#34d399",
  Fastify: "#34d399",
  "Node.js": "#4ade80",
  PostGIS: "#60a5fa",
  SQLite: "#38bdf8",
  "Three.js": "#a78bfa",
  Arduino: "#14b8a6",
  "Scikit-learn": "#f59e0b",
  OpenFOAM: "#38bdf8",
  Tailscale: "#94a3b8",
};

function cardShell(w, h, p, rx = 12) {
  return `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${p.surface}" stroke="${p.border}"/>
  <line x1="${rx + 2}" y1="1.5" x2="${w - rx - 2}" y2="1.5" stroke="${p.specular}" stroke-opacity="${p.specularOpacity}"/>`;
}

const SOCIAL_ICONS = {
  instagram: (col) =>
    `<g transform="translate(14,15) scale(0.95)" fill="none" stroke="${col}" stroke-width="1.6"><rect x="2" y="2" width="14" height="14" rx="4"/><circle cx="9" cy="9" r="3.2"/><circle cx="13.2" cy="4.8" r="0.8" fill="${col}" stroke="none"/></g>`,
  linkedin: (col) =>
    `<g transform="translate(14,15)"><rect x="1" y="1" width="16" height="16" rx="3" fill="none" stroke="${col}" stroke-width="1.5"/><circle cx="5.5" cy="5.5" r="1.1" fill="${col}"/><path d="M5.5 8v5.5M9 13.5V8m0 1.8c.5-1.2 1.5-1.8 2.6-1.8 1.5 0 2.4 1 2.4 2.7v2.8" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/></g>`,
  email: (col) =>
    `<g transform="translate(14,16)" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="2" width="16" height="12" rx="2"/><path d="m2 3.5 7 5 7-5"/></g>`,
  github: (col) =>
    `<g transform="translate(14,15) scale(0.75)"><path fill="${col}" fill-rule="evenodd" d="M12 1C5.92 1 1 5.92 1 12c0 4.86 3.15 8.98 7.52 10.44.55.1.75-.24.75-.53 0-.26-.01-.95-.02-1.87-3.06.66-3.7-1.47-3.7-1.47-.5-1.27-1.22-1.61-1.22-1.61-.99-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.19 3.2.91.1-.71.38-1.19.7-1.47-2.44-.28-5.01-1.22-5.01-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.02 1.13a10.5 10.5 0 0 1 5.5 0c2.1-1.43 3.02-1.13 3.02-1.13.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.22-2.58 5.15-5.03 5.42.39.34.75 1.01.75 2.04 0 1.47-.01 2.66-.01 3.02 0 .29.2.64.76.53C19.85 20.98 23 16.86 23 12c0-6.08-4.92-11-11-11Z"/></g>`,
};

function projectGlyph(kind, p) {
  if (kind === "mesh") {
    return `<g transform="translate(324,18)">
      <rect x="0" y="0" width="70" height="50" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
      <line x1="16" y1="32" x2="35" y2="12" stroke="${p.borderStrong}" stroke-width="1.2"/>
      <line x1="35" y1="12" x2="54" y2="32" stroke="${p.borderStrong}" stroke-width="1.2"/>
      <line x1="16" y1="32" x2="54" y2="32" stroke="${p.borderStrong}" stroke-width="1.2"/>
      <line x1="35" y1="12" x2="35" y2="41" stroke="${p.accent}" stroke-width="1.2" stroke-dasharray="2.5 2"/>
      <circle class="pulse-ring" cx="35" cy="12" r="8" fill="none" stroke="${p.accent}" stroke-width="1" opacity="0.45"/>
      <circle cx="16" cy="32" r="3" fill="${p.surface2}" stroke="${p.accent}" stroke-width="1.2"/>
      <circle cx="54" cy="32" r="3" fill="${p.surface2}" stroke="${p.accent}" stroke-width="1.2"/>
      <circle cx="35" cy="12" r="3.6" fill="${p.accent}"/>
      <circle cx="35" cy="41" r="3" fill="${p.secondary}"/>
    </g>`;
  }
  if (kind === "bridge") {
    return `<g transform="translate(324,18)">
      <rect x="0" y="0" width="70" height="50" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
      <rect x="9" y="11" width="22" height="28" rx="3.5" fill="${p.surface2}" stroke="${p.borderStrong}" stroke-width="1.2"/>
      <rect x="44" y="15" width="16" height="24" rx="3" fill="${p.surface}" stroke="${p.accent}" stroke-width="1.2"/>
      <path class="flow-dash" d="M31 22h13M31 29h13" stroke="${p.accent}" stroke-width="1.3" stroke-dasharray="3 2"/>
      <circle cx="52" cy="22" r="2" fill="${p.secondary}"/>
    </g>`;
  }
  if (kind === "cfd") {
    return `<g transform="translate(324,18)">
      <rect x="0" y="0" width="70" height="50" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
      <path d="M8 15c16-5 34-5 54 2" stroke="${p.borderStrong}" stroke-width="1.2" fill="none"/>
      <path class="flow-dash" d="M8 25c16-6 34-4 54 3" stroke="${p.accent}" stroke-width="1.4" stroke-dasharray="14 4" fill="none"/>
      <path d="M8 36c16-2 34 0 54 3" stroke="${p.borderStrong}" stroke-width="1.2" fill="none"/>
      <path d="M22 26c10-5 20-3 27 2-7 2-18 2-27-2Z" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="1.2"/>
    </g>`;
  }
  return `<g transform="translate(324,18)">
    <rect x="0" y="0" width="70" height="50" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
    <polyline points="8,27 19,27 24,15 31,37 37,22 43,27 60,27" fill="none" stroke="${p.secondary}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="pulse-dot" cx="60" cy="27" r="2.6" fill="${p.accent}"/>
  </g>`;
}

/** Section 1: Animated Waving Gradient Header Banner (Zero outage, SMIL/CSS waves) */
function renderBannerWave(mode, p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="190" viewBox="0 0 840 190" role="img" aria-label="Deekshith G (@deekshudevang) — 3rd-Year B.E CSE Student: Android Systems, Backend APIs, IoT &amp; Open Source">
  <style>
    .wave-a { animation: waveDriftA 9s ease-in-out infinite alternate; }
    .wave-b { animation: waveDriftB 12s ease-in-out infinite alternate; }
    .pulse { animation: pulseDot 2.2s ease-in-out infinite; }
    @keyframes waveDriftA { 0% { transform: translateX(0px); } 100% { transform: translateX(-80px); } }
    @keyframes waveDriftB { 0% { transform: translateX(-60px); } 100% { transform: translateX(20px); } }
    @keyframes pulseDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
    @media (prefers-reduced-motion: reduce) {
      .wave-a, .wave-b, .pulse { animation: none !important; transform: none !important; opacity: 1 !important; }
    }
  </style>
  <defs>
    <linearGradient id="hdr-bg-${mode}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.surface}"/>
      <stop offset="65%" stop-color="${p.surface2}"/>
      <stop offset="100%" stop-color="${p.accentSoft}"/>
    </linearGradient>
    <clipPath id="hdr-clip-${mode}">
      <rect x="0.5" y="0.5" width="839" height="189" rx="14"/>
    </clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="839" height="189" rx="14" fill="url(#hdr-bg-${mode})" stroke="${p.border}"/>
  <line x1="16" y1="1.5" x2="824" y2="1.5" stroke="${p.specular}" stroke-opacity="${p.specularOpacity}"/>
  <g clip-path="url(#hdr-clip-${mode})">
    <g stroke="${p.border}" stroke-width="1" opacity="0.28">
      <line x1="560" y1="0" x2="560" y2="190"/>
      <line x1="660" y1="0" x2="660" y2="190"/>
      <line x1="760" y1="0" x2="760" y2="190"/>
      <line x1="480" y1="54" x2="840" y2="54"/>
      <line x1="480" y1="108" x2="840" y2="108"/>
    </g>
    <path class="wave-b" d="M-80 144 C 140 108, 360 178, 580 140 C 760 110, 880 156, 980 132 L 980 200 L -80 200 Z" fill="${p.accent}" fill-opacity="0.11"/>
    <path class="wave-a" d="M-40 156 C 180 184, 420 124, 660 158 C 800 176, 890 136, 980 154 L 980 200 L -40 200 Z" fill="${p.accent}" fill-opacity="0.20"/>
    <path d="M0 172 C 220 154, 460 182, 840 162 L 840 190 L 0 190 Z" fill="${p.bg0}" fill-opacity="0.45"/>
  </g>
  <rect x="28" y="24" width="286" height="26" rx="13" fill="${p.bg0}" stroke="${p.borderStrong}"/>
  <circle class="pulse" cx="44" cy="37" r="4" fill="${p.secondary}"/>
  <text x="56" y="41" fill="${p.text}" font-family="${MONO}" font-size="11.5" font-weight="500">3rd-Year CSE · Open to internships</text>
  <text x="812" y="41" text-anchor="end" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600">@deekshudevang</text>
  <text x="28" y="102" fill="${p.text}" font-family="${SANS}" font-size="44" font-weight="700" letter-spacing="-1.4">Deekshith G</text>
  <text x="28" y="132" fill="${p.muted}" font-family="${MONO}" font-size="13">Android Systems · Backend APIs · IoT Telemetry · Open Source</text>
</svg>`;
}

/** Section 2: Animated Typing Tagline SVG (4 rotating lines + static reduced-motion fallback) */
function renderTypingTagline(mode, p) {
  const lines = [
    "Building offline-first Android mesh & tactical incident systems",
    "Engineering FastAPI, TypeScript & PostgreSQL/PostGIS backends",
    "Bridging Arduino IoT telemetry with real-time ML alerts",
    "Crafting 3D vehicle CAD configurators & OpenFOAM CFD pipelines",
  ];
  const lineEls = lines
    .map(
      (txt, idx) =>
        `<text class="t-line l${idx}" x="52" y="29" fill="${p.text}" font-family="${MONO}" font-size="13.5" font-weight="500">${esc(txt)}</text>`
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="46" viewBox="0 0 840 46" role="img" aria-label="Rotating specialties: Building offline-first Android mesh systems; Engineering FastAPI, TypeScript and PostGIS backends; Bridging IoT telemetry with ML alerts; Crafting 3D CAD and OpenFOAM CFD tools">
  <style>
    .t-line { opacity: 0; animation: lineCycle 12s ${EASE} infinite; }
    .l0 { animation-delay: 0s; }
    .l1 { animation-delay: 3s; }
    .l2 { animation-delay: 6s; }
    .l3 { animation-delay: 9s; }
    .caret { animation: blink 1s steps(2, start) infinite; }
    .t-static { opacity: 0; }
    @keyframes lineCycle {
      0% { opacity: 0; transform: translateY(5px); }
      4%, 22% { opacity: 1; transform: translateY(0px); }
      26%, 100% { opacity: 0; transform: translateY(-4px); }
    }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .t-line, .caret { animation: none !important; opacity: 0 !important; }
      .t-static { opacity: 1 !important; }
    }
  </style>
  ${cardShell(840, 46, p, 10)}
  <rect x="14" y="11" width="24" height="24" rx="6" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="26" y="27.5" text-anchor="middle" fill="${p.accent}" font-family="${MONO}" font-size="13" font-weight="700">&gt;_</text>
  ${lineEls}
  <text class="t-static" x="52" y="29" fill="${p.text}" font-family="${MONO}" font-size="13">Offline-first Android · FastAPI &amp; TS Backends · IoT Telemetry · 3D/CFD</text>
  <rect class="caret" x="814" y="15" width="7" height="16" rx="1.5" fill="${p.accent}"/>
</svg>`;
}

/** Section 5: 2-Column Repo Pin Card */
function renderProjectCard(proj, idx, p) {
  const delay = idx * tokens.motion.staggerMs;
  let cx = 20;
  const chips = proj.stack
    .map((tech) => {
      const w = Math.round(tech.length * 6.0 + 21);
      const x = cx;
      cx += w + 5;
      const dotCol = TECH_COLORS[tech] || p.accent;
      return `<rect x="${x}" y="140" width="${w}" height="24" rx="6" fill="${p.bg0}" stroke="${p.border}"/>
      <circle cx="${x + 9}" cy="152" r="2.5" fill="${dotCol}"/>
      <text x="${x + 16}" y="155.5" fill="${p.text}" font-family="${MONO}" font-size="10.5">${esc(tech)}</text>`;
    })
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="414" height="184" viewBox="0 0 414 184" role="img" aria-label="${esc(proj.title)} — ${esc(proj.line1)} ${esc(proj.line2)} Stack: ${esc(proj.stack.join(", "))}">
  <style>
    .card { opacity: 0; animation: fadeUp ${tokens.motion.entranceMs}ms ${EASE} ${delay}ms forwards; }
    .pulse-ring { animation: ringPulse 2.6s ease-out infinite; transform-origin: 35px 12px; }
    .pulse-dot { animation: dotBlink 1.8s ease-in-out infinite; }
    .flow-dash { animation: dashMove 3s linear infinite; }
    @keyframes fadeUp { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0px); } }
    @keyframes ringPulse { 0% { transform: scale(0.75); opacity: 0.7; } 100% { transform: scale(1.45); opacity: 0; } }
    @keyframes dotBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
    @keyframes dashMove { to { stroke-dashoffset: -18; } }
    @media (prefers-reduced-motion: reduce) {
      .card { opacity: 1 !important; animation: none !important; transform: none !important; }
      .pulse-ring, .pulse-dot, .flow-dash { animation: none !important; }
    }
  </style>
  <g class="card">
    ${cardShell(414, 184, p, 12)}
    <text x="20" y="30" fill="${p.accent}" font-family="${MONO}" font-size="11" font-weight="600">${esc(proj.index)} // ${esc(proj.visibility.toUpperCase())} ↗</text>
    <text x="20" y="54" fill="${p.text}" font-family="${SANS}" font-size="17" font-weight="600" letter-spacing="-0.3">${esc(proj.title)}</text>
    ${projectGlyph(proj.glyph, p)}
    <line x1="20" y1="80" x2="394" y2="80" stroke="${p.border}"/>
    <text x="20" y="102" fill="${p.text}" font-family="${SANS}" font-size="13.5">${esc(proj.line1)}</text>
    <text x="20" y="121" fill="${p.muted}" font-family="${SANS}" font-size="13.5">${esc(proj.line2)}</text>
    ${chips}
  </g>
</svg>`;
}

/** Section 6a: Stats Card (414 x 186) */
function renderStatsPanel(p) {
  const kpis = [
    ["PUBLIC REPOS", String(activity.publicRepos), p.accent],
    ["OWNED REPOS", String(activity.ownRepos), p.secondary],
    ["TOTAL STARS", String(activity.stars), p.accent],
    [
      activity.recentPushCommits !== null ? "RECENT PUSHES" : "FOLLOWERS",
      activity.recentPushCommits !== null
        ? String(activity.recentPushCommits)
        : String(activity.followers),
      p.secondary,
    ],
  ];
  const tiles = kpis
    .map(([lbl, val, col], i) => {
      const c = i % 2;
      const r = Math.floor(i / 2);
      const x = 20 + c * 190;
      const y = 52 + r * 60;
      return `<rect x="${x}" y="${y}" width="182" height="52" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <line x1="${x + 10}" y1="${y + 1.5}" x2="${x + 42}" y2="${y + 1.5}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
  <text x="${x + 14}" y="${y + 19}" fill="${p.muted}" font-family="${MONO}" font-size="10">${esc(lbl)}</text>
  <text x="${x + 14}" y="${y + 42}" fill="${p.text}" font-family="${MONO}" font-size="22" font-weight="600">${esc(val)}</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="414" height="186" viewBox="0 0 414 186" role="img" aria-label="GitHub Stats for ${esc(activity.username)}: ${activity.publicRepos} public repos, ${activity.ownRepos} owned repos, ${activity.stars} stars">
  ${cardShell(414, 186, p, 12)}
  <text x="20" y="28" fill="${p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="1.1">// GITHUB STATS</text>
  <text x="394" y="28" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="10">${esc(activity.fetchedAt)}</text>
  <line x1="20" y1="40" x2="394" y2="40" stroke="${p.border}"/>
  ${tiles}
</svg>`;
}

/** Section 6b: Streak / Cadence Telemetry Card (414 x 186) — zero fabricated streaks */
function renderStreakPanel(p) {
  const hasCal = activity.currentStreak !== null && activity.longestStreak !== null;
  const mainLabel = hasCal ? "CURRENT STREAK" : "ACTIVE DAYS (RECENT)";
  const mainVal = hasCal
    ? `${activity.currentStreak}d`
    : `${activity.activeEventDays ?? "--"}d`;
  const sideLabel = hasCal ? "LONGEST STREAK" : "FOLLOWERS";
  const sideVal = hasCal ? `${activity.longestStreak}d` : String(activity.followers);
  const footLabel = hasCal ? "YEAR CONTRIBUTIONS" : "LATEST PUSH DATE";
  const footVal = hasCal
    ? String(activity.totalYearContributions)
    : activity.lastPushed;

  const days = (activity.dailyActivity || []).slice(-14);
  const maxC = Math.max(1, ...days.map((d) => d.count));
  const bars = days
    .map((d, i) => {
      const bx = 20 + i * 26.8;
      const barH = d.count === 0 ? 4 : Math.max(8, Math.round((d.count / maxC) * 32));
      const by = 166 - barH;
      const fill = d.count === 0 ? p.border : d.count >= maxC * 0.6 ? p.secondary : p.accent;
      return `<rect x="${bx.toFixed(1)}" y="${by}" width="18" height="${barH}" rx="3" fill="${fill}" opacity="${d.count === 0 ? "0.45" : "0.95"}"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="414" height="186" viewBox="0 0 414 186" role="img" aria-label="GitHub Commit Cadence and Streak Telemetry for ${esc(activity.username)}">
  ${cardShell(414, 186, p, 12)}
  <text x="20" y="28" fill="${p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="1.1">// COMMIT CADENCE</text>
  <text x="394" y="28" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="10">LAST 14 DAYS</text>
  <line x1="20" y1="40" x2="394" y2="40" stroke="${p.border}"/>
  <rect x="20" y="52" width="118" height="58" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="32" y="70" fill="${p.muted}" font-family="${MONO}" font-size="9.5">${esc(mainLabel)}</text>
  <text x="32" y="96" fill="${p.secondary}" font-family="${MONO}" font-size="22" font-weight="700">${esc(mainVal)}</text>
  <rect x="148" y="52" width="112" height="58" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="160" y="70" fill="${p.muted}" font-family="${MONO}" font-size="9.5">${esc(sideLabel)}</text>
  <text x="160" y="96" fill="${p.text}" font-family="${MONO}" font-size="22" font-weight="600">${esc(sideVal)}</text>
  <rect x="270" y="52" width="124" height="58" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="282" y="70" fill="${p.muted}" font-family="${MONO}" font-size="9.5">${esc(footLabel)}</text>
  <text x="282" y="95" fill="${p.accent}" font-family="${MONO}" font-size="13.5" font-weight="600">${esc(footVal)}</text>
  <text x="20" y="127" fill="${p.muted}" font-family="${MONO}" font-size="9.5">DAILY EVENT INTENSITY</text>
  ${bars}
</svg>`;
}

/** Section 6c: Top Languages Card (840 x 146) */
function renderTopLangs(p) {
  const barX = 24;
  const barY = 56;
  const barW = 792;
  const barH = 12;
  const totalPct = activity.languages.reduce((s, l) => s + l.pct, 0) || 100;
  let cursor = barX;
  const barSegs = activity.languages
    .map((l, idx) => {
      const segW =
        idx === activity.languages.length - 1
          ? Math.max(0, barX + barW - cursor)
          : (l.pct / totalPct) * barW;
      const fill = TECH_COLORS[l.name] || p.accent;
      const rect = `<rect x="${cursor.toFixed(2)}" y="${barY}" width="${segW.toFixed(2)}" height="${barH}" fill="${fill}"/>`;
      cursor += segW;
      return rect;
    })
    .join("");

  const legend = activity.languages
    .map((l, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const lx = 24 + col * 270;
      const ly = 96 + row * 26;
      const fill = TECH_COLORS[l.name] || p.accent;
      return `<circle cx="${lx + 5}" cy="${ly - 4}" r="4.2" fill="${fill}"/>
  <text x="${lx + 16}" y="${ly}" fill="${p.text}" font-family="${SANS}" font-size="13" font-weight="500">${esc(l.name)}</text>
  <text x="${lx + 242}" y="${ly}" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="12.5">${l.pct.toFixed(1)}%</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="146" viewBox="0 0 840 146" role="img" aria-label="Top Languages by byte volume across ${activity.ownRepos} owned repos">
  <defs><clipPath id="tl-clip"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="6"/></clipPath></defs>
  ${cardShell(840, 146, p, 12)}
  <text x="24" y="29" fill="${p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="1.1">// TOP LANGUAGES</text>
  <text x="816" y="29" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="10.5">ACROSS ${activity.ownRepos} OWNED REPOS (EXCLUDING FORKS)</text>
  <line x1="24" y1="42" x2="816" y2="42" stroke="${p.border}"/>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="6" fill="${p.track}"/>
  <g clip-path="url(#tl-clip)">${barSegs}</g>
  ${legend}
</svg>`;
}

/** Section 6d: Smooth Spline Activity Graph (840 x 210) */
function renderActivityGraph(mode, p) {
  const days = (activity.dailyActivity || []).length
    ? activity.dailyActivity
    : [{ date: activity.fetchedAt, count: 0 }];
  const padL = 46;
  const padR = 28;
  const padT = 56;
  const plotW = 840 - padL - padR;
  const plotH = 114;
  const baseY = padT + plotH;
  const maxVal = Math.max(4, ...days.map((d) => d.count));

  const pts = days.map((d, i) => {
    const x = days.length === 1 ? padL + plotW / 2 : padL + (i / (days.length - 1)) * plotW;
    const y = baseY - (d.count / maxVal) * (plotH - 12);
    return { x, y, ...d };
  });

  // Smooth cubic spline path
  let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

  const gridLines = [0, 0.5, 1]
    .map((f) => {
      const gy = baseY - f * (plotH - 12);
      const val = Math.round(f * maxVal);
      return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${padL + plotW}" y2="${gy.toFixed(1)}" stroke="${p.border}" stroke-dasharray="${f === 0 ? "none" : "3 3"}"/>
  <text x="${padL - 8}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="10">${val}</text>`;
    })
    .join("\n  ");

  const dots = pts
    .map((pt, i) => {
      const isPeak = pt.count > 0 && pt.count === Math.max(...pts.map((q) => q.count));
      const label = (i % 3 === 0 && i < pts.length - 2) || i === pts.length - 1
        ? `<text x="${pt.x.toFixed(1)}" y="${baseY + 18}" text-anchor="middle" fill="${p.muted}" font-family="${MONO}" font-size="10">${pt.date.slice(5)}</text>`
        : "";
      const peakLbl = isPeak
        ? `<text x="${pt.x.toFixed(1)}" y="${Math.max(padT + 8, pt.y - 9).toFixed(1)}" text-anchor="middle" fill="${p.secondary}" font-family="${MONO}" font-size="10" font-weight="600">${pt.count}</text>`
        : "";
      return `${label}${peakLbl}<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${isPeak ? 4.2 : 3}" fill="${isPeak ? p.secondary : p.accent}" stroke="${p.surface}" stroke-width="1.5"/>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="210" viewBox="0 0 840 210" role="img" aria-label="14-day GitHub activity spline graph for ${esc(activity.username)} showing commit and event density">
  <defs>
    <linearGradient id="ag-fill-${mode}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0.02"/>
    </linearGradient>
  </defs>
  ${cardShell(840, 210, p, 12)}
  <text x="24" y="29" fill="${p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="1.1">// ACTIVITY GRAPH</text>
  <text x="816" y="29" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="10.5">14-DAY COMMIT / EVENT INTENSITY</text>
  <line x1="24" y1="42" x2="816" y2="42" stroke="${p.border}"/>
  ${gridLines}
  <path d="${areaPath}" fill="url(#ag-fill-${mode})"/>
  <path d="${linePath}" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-linecap="round"/>
  ${dots}
</svg>`;
}

/** Section 9: Connect Social Pill */
function renderSocialPill(s, p) {
  const iconCol =
    s.brandHex === "accent" ? p.accent : s.brandHex === "text" ? p.text : s.brandHex;
  const handleSize = s.handle.length > 18 ? 9 : 10.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="204" height="48" viewBox="0 0 212 48" role="img" aria-label="${esc(s.label)} (${esc(s.handle)}) — clickable link">
  ${cardShell(212, 48, p, 10)}
  <rect x="1.5" y="11" width="2.5" height="26" rx="1.2" fill="${iconCol}"/>
  ${SOCIAL_ICONS[s.id](iconCol)}
  <text x="38" y="21" fill="${p.text}" font-family="${SANS}" font-size="13" font-weight="600">${esc(s.label)}</text>
  <text x="38" y="36" fill="${p.muted}" font-family="${MONO}" font-size="${handleSize}">${esc(s.handle)}</text>
  <rect x="180" y="12" width="22" height="24" rx="6" fill="${p.surface2}" stroke="${p.border}"/>
  <text x="191" y="28" text-anchor="middle" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600">↗</text>
</svg>`;
}

/** Animated Precision Divider */
function renderDivider(mode, p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="12" viewBox="0 0 840 12" role="presentation" aria-hidden="true">
  <style>
    .sweep { animation: sweepLine ${tokens.motion.dividerMs}ms linear infinite; }
    @keyframes sweepLine { 0% { transform: translateX(-140px); opacity: 0; } 15% { opacity: 0.9; } 85% { opacity: 0.9; } 100% { transform: translateX(840px); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .sweep { animation: none !important; opacity: 0 !important; } }
  </style>
  <defs>
    <linearGradient id="div-grad-${mode}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${p.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="div-clip-${mode}"><rect x="0" y="5" width="840" height="2"/></clipPath>
  </defs>
  <line x1="0" y1="6" x2="840" y2="6" stroke="${p.border}" stroke-width="1"/>
  <g clip-path="url(#div-clip-${mode})"><rect class="sweep" x="0" y="5" width="140" height="2" fill="url(#div-grad-${mode})"/></g>
</svg>`;
}

/** Section 10: Animated Waving Footer Matching Header */
function renderFooterWave(mode, p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="106" viewBox="0 0 840 106" role="img" aria-label="Closing banner: Deekshith G — Open to internships and open-source collaboration">
  <style>
    .f-wave-a { animation: fwA 10s ease-in-out infinite alternate; }
    .f-wave-b { animation: fwB 13s ease-in-out infinite alternate; }
    @keyframes fwA { 0% { transform: translateX(0px); } 100% { transform: translateX(-70px); } }
    @keyframes fwB { 0% { transform: translateX(-50px); } 100% { transform: translateX(25px); } }
    @media (prefers-reduced-motion: reduce) { .f-wave-a, .f-wave-b { animation: none !important; transform: none !important; } }
  </style>
  <defs>
    <linearGradient id="ftr-bg-${mode}" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.surface}"/>
      <stop offset="70%" stop-color="${p.surface2}"/>
      <stop offset="100%" stop-color="${p.accentSoft}"/>
    </linearGradient>
    <clipPath id="ftr-clip-${mode}"><rect x="0.5" y="0.5" width="839" height="105" rx="14"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="839" height="105" rx="14" fill="url(#ftr-bg-${mode})" stroke="${p.border}"/>
  <g clip-path="url(#ftr-clip-${mode})">
    <path class="f-wave-b" d="M-80 28 C 160 60, 420 4, 680 34 C 820 50, 900 18, 980 34 L 980 0 L -80 0 Z" fill="${p.accent}" fill-opacity="0.12"/>
    <path class="f-wave-a" d="M-40 18 C 200 0, 440 46, 700 18 C 820 4, 900 28, 980 14 L 980 0 L -40 0 Z" fill="${p.accent}" fill-opacity="0.20"/>
  </g>
  <text x="28" y="64" fill="${p.text}" font-family="${SANS}" font-size="14.5" font-weight="600">Thanks for visiting — let&apos;s build resilient software.</text>
  <text x="28" y="84" fill="${p.muted}" font-family="${MONO}" font-size="11">Precision Cyan theme · Generated via tokens.json &amp; GitHub Actions · Synced ${esc(activity.fetchedAt)}</text>
</svg>`;
}

for (const [mode, palette] of Object.entries(tokens.themes)) {
  writeSvg(`banner-wave-${mode}.svg`, renderBannerWave(mode, palette));
  writeSvg(`typing-${mode}.svg`, renderTypingTagline(mode, palette));
  projects.forEach((proj, idx) => {
    writeSvg(`project-${proj.slug}-${mode}.svg`, renderProjectCard(proj, idx, palette));
  });
  writeSvg(`stats-panel-${mode}.svg`, renderStatsPanel(palette));
  writeSvg(`streak-panel-${mode}.svg`, renderStreakPanel(palette));
  writeSvg(`top-langs-${mode}.svg`, renderTopLangs(palette));
  writeSvg(`activity-graph-${mode}.svg`, renderActivityGraph(mode, palette));
  for (const s of socials) {
    writeSvg(`social-${s.id}-${mode}.svg`, renderSocialPill(s, palette));
  }
  writeSvg(`divider-${mode}.svg`, renderDivider(mode, palette));
  writeSvg(`footer-wave-${mode}.svg`, renderFooterWave(mode, palette));
}

// Auto-update Section 8 recent activity markers inside README.md when present
const readmePath = path.join(ROOT, "README.md");
if (fs.existsSync(readmePath) && Array.isArray(activity.recentEvents) && activity.recentEvents.length) {
  const readme = fs.readFileSync(readmePath, "utf8");
  const startMark = "<!--RECENT_ACTIVITY:START-->";
  const endMark = "<!--RECENT_ACTIVITY:END-->";
  if (readme.includes(startMark) && readme.includes(endMark)) {
    const rows = activity.recentEvents
      .map((ev) => `- \`${ev.date}\` — ${ev.action} [${ev.repo}](${ev.url})`)
      .join("\n");
    const block = `${startMark}\n${rows}\n${endMark}`;
    const updated = readme.replace(
      new RegExp(`${startMark}[\\s\\S]*?${endMark}`),
      block
    );
    fs.writeFileSync(readmePath, updated, "utf8");
  }
}

console.log("Built 10-section dark/light SVGs into assets/ and updated recent activity log.");
