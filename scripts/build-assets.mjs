#!/usr/bin/env node
/**
 * Single-source SVG generator for deekshudevang GitHub profile.
 * Reads tokens.json + data/*.json and writes dark & light SVGs to assets/.
 * Zero external requests, zero JS inside SVGs, full prefers-reduced-motion support.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(".");
const ASSETS = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS, { recursive: true });

const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, "tokens.json"), "utf8"));
const socials = JSON.parse(fs.readFileSync(path.join(ROOT, "data/socials.json"), "utf8"));
const projects = JSON.parse(fs.readFileSync(path.join(ROOT, "data/projects.json"), "utf8"));
const stack = JSON.parse(fs.readFileSync(path.join(ROOT, "data/stack.json"), "utf8"));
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
  "C++17": "#ec4899",
  C: "#94a3b8",
  Rust: "#fb923c",
  Java: "#f59e0b",
  HTML5: "#f97316",
  CSS3: "#0ea5e9",
  React: "#38bdf8",
  "Next.js": "#94a3b8",
  FastAPI: "#34d399",
  Fastify: "#34d399",
  "Node.js": "#4ade80",
  Django: "#22c55e",
  "PostgreSQL + PostGIS": "#60a5fa",
  PostGIS: "#60a5fa",
  SQLite: "#38bdf8",
  Redis: "#f87171",
  MongoDB: "#4ade80",
  "Three.js": "#a78bfa",
  "Tailwind CSS": "#22d3ee",
  Arduino: "#14b8a6",
  "Arduino Mega 2560": "#14b8a6",
  "Scikit-learn": "#f59e0b",
  OpenFOAM: "#38bdf8",
  Tailscale: "#94a3b8",
  "Docker & Compose": "#38bdf8",
  GitHub: "#94a3b8",
  "GitHub Actions": "#60a5fa",
};

/** Shared Bento card frame with 1px border + top specular highlight. */
function cardShell(w, h, p, rx = 12) {
  return `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${p.surface}" stroke="${p.border}"/>
  <line x1="${rx + 2}" y1="1.5" x2="${w - rx - 2}" y2="1.5" stroke="${p.specular}" stroke-opacity="${p.specularOpacity}"/>`;
}

// Inline brand icon paths (zero external requests)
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

// Minimalist 12x12 category glyphs for Tech Matrix headers
const CAT_ICONS = {
  Languages: (c) => `<path d="M4 3 1 6l3 3M8 3l3 3-3 3M6.8 2.5 5.2 9.5" stroke="${c}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  "Android & Mobile": (c) => `<rect x="3" y="1" width="6" height="10" rx="1.4" stroke="${c}" stroke-width="1.3" fill="none"/><line x1="5" y1="9" x2="7" y2="9" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`,
  "Backend & Databases": (c) => `<ellipse cx="6" cy="3" rx="4" ry="1.6" stroke="${c}" stroke-width="1.2" fill="none"/><path d="M2 3v6c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6V3M2 6c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6" stroke="${c}" stroke-width="1.2" fill="none"/>`,
  "Web, 3D & Graphics": (c) => `<polygon points="6,1 10.5,3.5 10.5,8.5 6,11 1.5,8.5 1.5,3.5" stroke="${c}" stroke-width="1.2" fill="none"/><path d="M1.5 3.5 6 6l4.5-2.5M6 6v5" stroke="${c}" stroke-width="1.1" fill="none"/>`,
  "IoT & Embedded": (c) => `<rect x="3" y="3" width="6" height="6" rx="1" stroke="${c}" stroke-width="1.2" fill="none"/><path d="M4.5 1v2M7.5 1v2M4.5 9v2M7.5 9v2M1 4.5h2M1 7.5h2M9 4.5h2M9 7.5h2" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>`,
  "Engineering & CFD": (c) => `<path d="M1 4c3-2 6-1 10 1M1 8c3-1 6 0 10 2" stroke="${c}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  "DevOps & Tools": (c) => `<circle cx="6" cy="6" r="2.2" stroke="${c}" stroke-width="1.2" fill="none"/><path d="M6 1v2M6 9v2M1 6h2M9 6h2M2.5 2.5l1.4 1.4M8.1 8.1l1.4 1.4M9.5 2.5 8.1 3.9M3.9 8.1 2.5 9.5" stroke="${c}" stroke-width="1.1" stroke-linecap="round"/>`,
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

function renderHero(mode, p) {
  const phrases = ["Android Systems", "Backend APIs", "IoT Telemetry", "Open Source"];
  const phraseEls = phrases
    .map(
      (txt, idx) =>
        `<text class="role-item r${idx}" x="0" y="0" fill="${p.text}" font-family="${MONO}" font-size="16" font-weight="500">${esc(txt)}</text>`
    )
    .join("\n    ");

  const kpiRows = [
    ["HANDLE", "@deekshudevang"],
    ["REPOS", `${activity.ownRepos} owned · ${activity.publicRepos} public`],
    ["LAST PUSH", activity.lastPushed],
    ["FOCUS", "Android · FastAPI · TS · IoT"],
  ];
  const rowEls = kpiRows
    .map(([k, v], i) => {
      const ry = 70 + i * 23;
      return `<text x="472" y="${ry}" fill="${p.muted}" font-family="${MONO}" font-size="10.5">${esc(k)}</text>
  <text x="702" y="${ry}" text-anchor="end" fill="${p.text}" font-family="${MONO}" font-size="11" font-weight="500">${esc(v)}</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="206" viewBox="0 0 740 182" role="img" aria-label="Deekshith G — 3rd-Year B.E CSE Student: Android Systems, Backend APIs, IoT Telemetry, and Open Source, open to internships">
  <style>
    .mesh { animation: meshDrift ${tokens.motion.meshDriftMs}ms ${EASE} infinite alternate; transform-origin: 540px 90px; }
    .pulse { animation: pulseDot ${tokens.motion.pulseMs}ms ease-in-out infinite; }
    .caret { animation: caretBlink 1.1s steps(2, start) infinite; }
    .role-item { opacity: 0; animation: roleCycle ${tokens.motion.roleCycleMs}ms ${EASE} infinite; }
    .r0 { animation-delay: 0s; }
    .r1 { animation-delay: 2.5s; }
    .r2 { animation-delay: 5s; }
    .r3 { animation-delay: 7.5s; }
    .static-role { opacity: 0; }
    @keyframes meshDrift {
      0% { transform: translate(0px, 0px) scale(1); }
      100% { transform: translate(-14px, 6px) scale(1.05); }
    }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @keyframes caretBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    @keyframes roleCycle {
      0% { opacity: 0; transform: translateY(5px); }
      5%, 22% { opacity: 1; transform: translateY(0px); }
      27%, 100% { opacity: 0; transform: translateY(-4px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .mesh, .pulse, .caret, .role-item { animation: none !important; }
      .role-item, .caret { opacity: 0 !important; }
      .static-role { opacity: 1 !important; }
      .pulse { opacity: 1 !important; }
    }
  </style>
  <defs>
    <radialGradient id="hero-glow-${mode}" cx="70%" cy="30%" r="60%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.16"/>
      <stop offset="55%" stop-color="${p.secondary}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="${p.surface}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="hero-clip-${mode}">
      <rect x="0.5" y="0.5" width="739" height="181" rx="12"/>
    </clipPath>
  </defs>
  ${cardShell(740, 182, p, 12)}
  <g clip-path="url(#hero-clip-${mode})">
    <rect class="mesh" x="220" y="-30" width="560" height="260" fill="url(#hero-glow-${mode})"/>
    <g stroke="${p.border}" stroke-width="1" opacity="0.32">
      <line x1="454" y1="0" x2="454" y2="182"/>
      <line x1="540" y1="0" x2="540" y2="182"/>
      <line x1="630" y1="0" x2="630" y2="182"/>
      <line x1="454" y1="60" x2="740" y2="60"/>
      <line x1="454" y1="120" x2="740" y2="120"/>
    </g>
  </g>
  <!-- Status Pill -->
  <rect x="28" y="22" width="286" height="26" rx="13" fill="${p.surface2}" stroke="${p.borderStrong}"/>
  <circle class="pulse" cx="44" cy="35" r="4" fill="${p.secondary}"/>
  <text x="56" y="39" fill="${p.text}" font-family="${MONO}" font-size="11.5" font-weight="500">3rd-Year CSE · Open to internships</text>

  <!-- Display Name & Cycling Specialty -->
  <text x="28" y="94" fill="${p.text}" font-family="${SANS}" font-size="42" font-weight="600" letter-spacing="-1.3">Deekshith G</text>
  <text x="28" y="130" fill="${p.accent}" font-family="${MONO}" font-size="16" font-weight="600">&gt;</text>
  <g transform="translate(46, 130)">
    ${phraseEls}
    <rect class="caret" x="158" y="-12" width="7" height="15" rx="1" fill="${p.accent}"/>
    <text class="static-role" x="0" y="0" fill="${p.text}" font-family="${MONO}" font-size="15.5" font-weight="500">Android · Backend · IoT · Open Source</text>
  </g>
  <text x="28" y="158" fill="${p.muted}" font-family="${MONO}" font-size="11.5">B.E Computer Science &amp; Engineering</text>

  <!-- Right Instrument Telemetry Sub-Panel -->
  <rect x="456" y="20" width="260" height="142" rx="10" fill="${p.bg0}" stroke="${p.borderStrong}"/>
  <text x="472" y="40" fill="${p.accent}" font-family="${MONO}" font-size="10.5" font-weight="600" letter-spacing="1.1">SYSTEM // PROFILE</text>
  <rect x="660" y="28" width="42" height="16" rx="8" fill="${p.secondarySoft}" stroke="${p.secondary}" stroke-opacity="0.4"/>
  <text x="681" y="39" text-anchor="middle" fill="${p.secondary}" font-family="${MONO}" font-size="9.5" font-weight="600">LIVE</text>
  <line x1="472" y1="50" x2="702" y2="50" stroke="${p.border}"/>
  ${rowEls}
</svg>`;
}

function renderSocialPill(s, p) {
  const iconCol =
    s.brandHex === "accent" ? p.accent : s.brandHex === "text" ? p.text : s.brandHex;
  const handleSize = s.handle.length > 18 ? 9 : 10.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="204" height="48" viewBox="0 0 212 48" role="img" aria-label="${esc(s.label)} (${esc(s.handle)}) — clickable profile link">
  ${cardShell(212, 48, p, 10)}
  <rect x="1.5" y="11" width="2.5" height="26" rx="1.2" fill="${iconCol}"/>
  ${SOCIAL_ICONS[s.id](iconCol)}
  <text x="38" y="21" fill="${p.text}" font-family="${SANS}" font-size="13" font-weight="600">${esc(s.label)}</text>
  <text x="38" y="36" fill="${p.muted}" font-family="${MONO}" font-size="${handleSize}">${esc(s.handle)}</text>
  <rect x="180" y="12" width="22" height="24" rx="6" fill="${p.surface2}" stroke="${p.border}"/>
  <text x="191" y="28" text-anchor="middle" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600">↗</text>
</svg>`;
}

function renderAbout(p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="484" height="176" viewBox="0 0 484 176" role="img" aria-label="About Deekshith G: 3rd-year B.E CSE student engineering offline-first Android apps, FastAPI and TypeScript backends, IoT telemetry, and 3D CAD tools">
  ${cardShell(484, 176, p, 12)}
  <text x="22" y="29" fill="${p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="1.2">// ABOUT</text>
  <rect x="378" y="15" width="84" height="20" rx="6" fill="${p.surface2}" stroke="${p.border}"/>
  <text x="420" y="29" text-anchor="middle" fill="${p.muted}" font-family="${MONO}" font-size="10">CSE · YEAR 3</text>
  <line x1="22" y1="42" x2="462" y2="42" stroke="${p.border}"/>
  <text x="22" y="68" fill="${p.text}" font-family="${SANS}" font-size="14.5" font-weight="500">3rd-year B.E CSE student engineering offline-first Android</text>
  <text x="22" y="90" fill="${p.text}" font-family="${SANS}" font-size="14.5" font-weight="500">apps, FastAPI &amp; TypeScript backends, IoT &amp; 3D CAD tools.</text>
  <rect x="22" y="114" width="440" height="42" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="34" y="131" fill="${p.accent}" font-family="${MONO}" font-size="10" font-weight="600" letter-spacing="0.8">ENGINEERING PRINCIPLES</text>
  <text x="34" y="147" fill="${p.muted}" font-family="${MONO}" font-size="11">Tested codebases · Explicit failure modes · Clean diffs</text>
</svg>`;
}

function renderNow(p) {
  const rows = [
    ["BUILDING", "Nexus-Support · Antigravity IDE", p.secondary],
    ["LEARNING", "PostGIS · Distributed mesh · CFD", p.accent],
    ["SEEKING", "SWE Internships · Open Source", p.text],
  ];
  const rowEls = rows
    .map(([k, v, dotCol], i) => {
      const y = 52 + i * 36;
      return `<rect x="18" y="${y}" width="308" height="30" rx="6" fill="${p.bg0}" stroke="${p.border}"/>
  <circle cx="31" cy="${y + 15}" r="3.2" fill="${dotCol}"/>
  <text x="42" y="${y + 19}" fill="${p.muted}" font-family="${MONO}" font-size="10.5" font-weight="600">${esc(k)}</text>
  <text x="316" y="${y + 19}" text-anchor="end" fill="${p.text}" font-family="${MONO}" font-size="11">${esc(v)}</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="344" height="176" viewBox="0 0 344 176" role="img" aria-label="Current status: building Nexus-Support and Antigravity Mobile IDE, learning PostGIS and CFD, seeking SWE internships and open source">
  ${cardShell(344, 176, p, 12)}
  <text x="20" y="29" fill="${p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="1.2">// NOW</text>
  <rect x="266" y="15" width="58" height="20" rx="10" fill="${p.secondarySoft}" stroke="${p.secondary}" stroke-opacity="0.45"/>
  <text x="295" y="28.5" text-anchor="middle" fill="${p.secondary}" font-family="${MONO}" font-size="10" font-weight="600">ACTIVE</text>
  <line x1="20" y1="42" x2="324" y2="42" stroke="${p.border}"/>
  ${rowEls}
</svg>`;
}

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
    @keyframes fadeUp {
      0% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 1; transform: translateY(0px); }
    }
    @keyframes ringPulse {
      0% { transform: scale(0.75); opacity: 0.7; }
      100% { transform: scale(1.45); opacity: 0; }
    }
    @keyframes dotBlink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    @keyframes dashMove {
      to { stroke-dashoffset: -18; }
    }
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

function renderTechMap(p) {
  const W = 840;
  const OUTER_PAD = 24;
  const COL_W = 390;
  const COL_GAP = 12;
  const CHIP_H = 23;
  const CHIP_GAP = 6;
  const ROW_STEP = 28;
  const SUB_PAD = 14;

  // Layout helper: measures & renders a sub-card box with icon, count badge & chips
  function buildSubCard(grp, x0, y0) {
    const innerMaxX = x0 + COL_W - SUB_PAD;
    let cy = y0 + 38;
    let cx = x0 + SUB_PAD;
    const chipEls = [];
    for (const item of grp.items) {
      const dotCol = TECH_COLORS[item] || null;
      const dotExtra = dotCol ? 10 : 0;
      const cw = Math.round(item.length * 6.5 + 16 + dotExtra);
      if (cx + cw > innerMaxX) {
        cx = x0 + SUB_PAD;
        cy += ROW_STEP;
      }
      const tx = dotCol ? cx + 16 : cx + cw / 2;
      const anchor = dotCol ? "" : ' text-anchor="middle"';
      const dotEl = dotCol ? `<circle cx="${cx + 9}" cy="${cy + 11.5}" r="2.6" fill="${dotCol}"/>` : "";
      chipEls.push(
        `<rect x="${cx}" y="${cy}" width="${cw}" height="${CHIP_H}" rx="6" fill="${p.surface2}" stroke="${p.border}"/>` +
          dotEl +
          `<text x="${tx}" y="${cy + 15.5}"${anchor} fill="${p.text}" font-family="${MONO}" font-size="11">${esc(item)}</text>`
      );
      cx += cw + CHIP_GAP;
    }
    const cardH = cy + CHIP_H + SUB_PAD - y0;
    const iconFn = CAT_ICONS[grp.name] || (() => "");
    const svg = `<rect x="${x0}" y="${y0}" width="${COL_W}" height="${cardH}" rx="10" fill="${p.bg0}" stroke="${p.border}"/>
  <g transform="translate(${x0 + SUB_PAD}, ${y0 + 13})">${iconFn(p.accent)}</g>
  <text x="${x0 + SUB_PAD + 18}" y="${y0 + 23}" fill="${p.accent}" font-family="${MONO}" font-size="11" font-weight="600" letter-spacing="0.7">${esc(grp.name.toUpperCase())}</text>
  <text x="${x0 + COL_W - SUB_PAD}" y="${y0 + 23}" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="10.5">${String(grp.items.length).padStart(2, "0")}</text>
  <line x1="${x0 + SUB_PAD}" y1="${y0 + 31}" x2="${x0 + COL_W - SUB_PAD}" y2="${y0 + 31}" stroke="${p.border}"/>
  ${chipEls.join("\n  ")}`;
    return { svg, cardH };
  }

  // Balance left vs right columns symmetrically:
  // Left: Languages(0), Android & Mobile(1), IoT & Embedded(4), Engineering & CFD(5)
  // Right: Backend & Databases(2), Web, 3D & Graphics(3), DevOps & Tools(6)
  const leftIdx = [0, 1, 4, 5];
  const rightIdx = [2, 3, 6];
  const parts = [];

  let ly = 56;
  for (const idx of leftIdx) {
    const res = buildSubCard(stack.productionGroups[idx], OUTER_PAD, ly);
    parts.push(res.svg);
    ly += res.cardH + 10;
  }

  let ry = 56;
  const rx0 = OUTER_PAD + COL_W + COL_GAP;
  for (const idx of rightIdx) {
    const res = buildSubCard(stack.productionGroups[idx], rx0, ry);
    parts.push(res.svg);
    ry += res.cardH + 10;
  }

  // Exploring footer bar
  const expY = Math.max(ly, ry) + 4;
  const expW = W - OUTER_PAD * 2;
  let ex = OUTER_PAD + 14;
  const expChips = [];
  for (const item of stack.exploring.items) {
    const cw = Math.round(item.length * 6.8 + 18);
    expChips.push(
      `<rect x="${ex}" y="${expY + 34}" width="${cw}" height="${CHIP_H}" rx="6" fill="${p.surface2}" stroke="${p.borderStrong}" stroke-dasharray="3 2"/>` +
        `<text x="${ex + cw / 2}" y="${expY + 49.5}" text-anchor="middle" fill="${p.muted}" font-family="${MONO}" font-size="11">${esc(item)}</text>`
    );
    ex += cw + 8;
  }
  const expH = 70;
  parts.push(`<rect x="${OUTER_PAD}" y="${expY}" width="${expW}" height="${expH}" rx="10" fill="${p.bg0}" stroke="${p.borderStrong}" stroke-dasharray="4 3"/>
  <text x="${OUTER_PAD + 14}" y="${expY + 21}" fill="${p.muted}" font-family="${MONO}" font-size="10.5" font-weight="600" letter-spacing="0.8">${esc(stack.exploring.name.toUpperCase())}</text>
  ${expChips.join("\n  ")}`);

  const H = expY + expH + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verified tech stack Bento matrix grouped across Languages, Android and Mobile, Backend and Databases, Web, 3D and Graphics, IoT and Embedded, Engineering and CFD, DevOps and Tools, plus Currently Exploring">
  ${cardShell(W, H, p, 12)}
  <text x="${OUTER_PAD}" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">// VERIFIED TECH STACK</text>
  <rect x="${W - OUTER_PAD - 216}" y="15" width="216" height="22" rx="6" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="${W - OUTER_PAD - 108}" y="29.5" text-anchor="middle" fill="${p.muted}" font-family="${MONO}" font-size="10.5">EVIDENCE-SCANNED · 20 REPOS</text>
  <line x1="${OUTER_PAD}" y1="44" x2="${W - OUTER_PAD}" y2="44" stroke="${p.border}"/>
  ${parts.join("\n  ")}
</svg>`;
}

function renderActivity(p) {
  const stats = [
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
  const statCells = stats
    .map(([lbl, val, ruleCol], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = 24 + col * 176;
      const sy = 58 + row * 68;
      return `<rect x="${sx}" y="${sy}" width="166" height="60" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <line x1="${sx + 10}" y1="${sy + 1.5}" x2="${sx + 46}" y2="${sy + 1.5}" stroke="${ruleCol}" stroke-width="2" stroke-linecap="round"/>
  <text x="${sx + 14}" y="${sy + 21}" fill="${p.muted}" font-family="${MONO}" font-size="10.5">${esc(lbl)}</text>
  <text x="${sx + 14}" y="${sy + 48}" fill="${p.text}" font-family="${MONO}" font-size="24" font-weight="600">${esc(val)}</text>`;
    })
    .join("\n  ");

  const panelX = 392;
  const panelW = 424;
  const barX = panelX + 20;
  const barY = 92;
  const barW = panelW - 40;
  const barH = 10;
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
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * 198;
      const ly = 124 + row * 22;
      const fill = TECH_COLORS[l.name] || p.accent;
      return `<circle cx="${lx + 5}" cy="${ly - 4}" r="4" fill="${fill}"/>
  <text x="${lx + 15}" y="${ly}" fill="${p.text}" font-family="${SANS}" font-size="12.5" font-weight="500">${esc(l.name)}</text>
  <text x="${lx + 182}" y="${ly}" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="12">${l.pct.toFixed(1)}%</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="214" viewBox="0 0 840 214" role="img" aria-label="GitHub Activity for ${esc(activity.username)}: ${activity.publicRepos} public repos, ${activity.ownRepos} owned repos, ${activity.stars} stars, top languages by byte volume">
  <defs>
    <clipPath id="act-bar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5"/>
    </clipPath>
  </defs>
  ${cardShell(840, 214, p, 12)}
  <text x="24" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">// GITHUB ACTIVITY</text>
  <text x="816" y="30" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="11">Last push: ${esc(activity.lastPushed)} · Synced ${esc(activity.fetchedAt)}</text>
  <line x1="24" y1="44" x2="816" y2="44" stroke="${p.border}"/>
  ${statCells}
  <rect x="${panelX}" y="58" width="${panelW}" height="128" rx="8" fill="${p.bg0}" stroke="${p.border}"/>
  <text x="${barX}" y="79" fill="${p.muted}" font-family="${MONO}" font-size="10.5" font-weight="600" letter-spacing="0.8">LANGUAGE VOLUME (OWNED REPOS)</text>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5" fill="${p.track}"/>
  <g clip-path="url(#act-bar-clip)">${barSegs}</g>
  ${legend}
</svg>`;
}

function renderContact(p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="100" viewBox="0 0 840 100" role="img" aria-label="Connect with Deekshith G for SWE internships, mobile and systems engineering, or open-source collaboration">
  ${cardShell(840, 100, p, 12)}
  <text x="24" y="32" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">// CONNECT</text>
  <rect x="652" y="18" width="164" height="22" rx="11" fill="${p.secondarySoft}" stroke="${p.secondary}" stroke-opacity="0.45"/>
  <text x="734" y="32.5" text-anchor="middle" fill="${p.secondary}" font-family="${MONO}" font-size="10.5" font-weight="600">IST (UTC+5:30) · OPEN</text>
  <line x1="24" y1="46" x2="816" y2="46" stroke="${p.border}"/>
  <text x="24" y="74" fill="${p.text}" font-family="${SANS}" font-size="15" font-weight="500">Open to SWE internships, mobile &amp; systems roles, and open-source collaboration.</text>
</svg>`;
}

function renderDivider(mode, p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="12" viewBox="0 0 840 12" role="presentation" aria-hidden="true">
  <style>
    .sweep { animation: sweepLine ${tokens.motion.dividerMs}ms linear infinite; }
    @keyframes sweepLine {
      0% { transform: translateX(-140px); opacity: 0; }
      15% { opacity: 0.9; }
      85% { opacity: 0.9; }
      100% { transform: translateX(840px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sweep { animation: none !important; opacity: 0 !important; }
    }
  </style>
  <defs>
    <linearGradient id="div-grad-${mode}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${p.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="div-clip-${mode}">
      <rect x="0" y="5" width="840" height="2"/>
    </clipPath>
  </defs>
  <line x1="0" y1="6" x2="840" y2="6" stroke="${p.border}" stroke-width="1"/>
  <g clip-path="url(#div-clip-${mode})">
    <rect class="sweep" x="0" y="5" width="140" height="2" fill="url(#div-grad-${mode})"/>
  </g>
</svg>`;
}

for (const [mode, palette] of Object.entries(tokens.themes)) {
  writeSvg(`hero-${mode}.svg`, renderHero(mode, palette));
  for (const s of socials) {
    writeSvg(`social-${s.id}-${mode}.svg`, renderSocialPill(s, palette));
  }
  writeSvg(`about-${mode}.svg`, renderAbout(palette));
  writeSvg(`now-${mode}.svg`, renderNow(palette));
  projects.forEach((proj, idx) => {
    writeSvg(`project-${proj.slug}-${mode}.svg`, renderProjectCard(proj, idx, palette));
  });
  writeSvg(`tech-map-${mode}.svg`, renderTechMap(palette));
  writeSvg(`activity-${mode}.svg`, renderActivity(palette));
  writeSvg(`contact-${mode}.svg`, renderContact(palette));
  writeSvg(`divider-${mode}.svg`, renderDivider(mode, palette));
}

console.log("Built all enhanced dark/light SVGs into assets/ from tokens.json + data/*.json");
