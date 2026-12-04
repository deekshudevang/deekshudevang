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

const LANG_COLORS = {
  C: "#64748b",
  Python: "#3b82f6",
  "C++": "#ec4899",
  TypeScript: "#38bdf8",
  Java: "#f59e0b",
  Kotlin: "#a78bfa",
  JavaScript: "#eab308",
  Rust: "#fb923c",
};

// Inline brand icon paths (16x16 viewBox, zero external requests)
const SOCIAL_ICONS = {
  instagram: (col) =>
    `<g transform="translate(14,13) scale(0.95)" fill="none" stroke="${col}" stroke-width="1.6"><rect x="2" y="2" width="14" height="14" rx="4"/><circle cx="9" cy="9" r="3.2"/><circle cx="13.2" cy="4.8" r="0.8" fill="${col}" stroke="none"/></g>`,
  linkedin: (col) =>
    `<g transform="translate(14,13)"><rect x="1" y="1" width="16" height="16" rx="3" fill="none" stroke="${col}" stroke-width="1.5"/><circle cx="5.5" cy="5.5" r="1.1" fill="${col}"/><path d="M5.5 8v5.5M9 13.5V8m0 1.8c.5-1.2 1.5-1.8 2.6-1.8 1.5 0 2.4 1 2.4 2.7v2.8" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/></g>`,
  email: (col) =>
    `<g transform="translate(14,14)" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="2" width="16" height="12" rx="2"/><path d="m2 3.5 7 5 7-5"/></g>`,
  github: (col) =>
    `<g transform="translate(14,13) scale(0.75)"><path fill="${col}" fill-rule="evenodd" d="M12 1C5.92 1 1 5.92 1 12c0 4.86 3.15 8.98 7.52 10.44.55.1.75-.24.75-.53 0-.26-.01-.95-.02-1.87-3.06.66-3.7-1.47-3.7-1.47-.5-1.27-1.22-1.61-1.22-1.61-.99-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.19 3.2.91.1-.71.38-1.19.7-1.47-2.44-.28-5.01-1.22-5.01-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.02 1.13a10.5 10.5 0 0 1 5.5 0c2.1-1.43 3.02-1.13 3.02-1.13.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.22-2.58 5.15-5.03 5.42.39.34.75 1.01.75 2.04 0 1.47-.01 2.66-.01 3.02 0 .29.2.64.76.53C19.85 20.98 23 16.86 23 12c0-6.08-4.92-11-11-11Z"/></g>`,
};

// Custom vector architecture glyphs per project (stroke-matched, no stock icons)
function projectGlyph(kind, p) {
  if (kind === "mesh") {
    return `<g transform="translate(344,18)" fill="none" stroke="${p.accent}" stroke-width="1.4" opacity="0.9">
      <line x1="12" y1="32" x2="36" y2="10" stroke="${p.border}"/>
      <line x1="36" y1="10" x2="58" y2="32" stroke="${p.border}"/>
      <line x1="12" y1="32" x2="58" y2="32" stroke="${p.border}"/>
      <line x1="36" y1="10" x2="36" y2="46" stroke="${p.accent}" stroke-dasharray="3 2"/>
      <circle cx="12" cy="32" r="3.5" fill="${p.surface2}"/>
      <circle cx="58" cy="32" r="3.5" fill="${p.surface2}"/>
      <circle cx="36" cy="10" r="4" fill="${p.accent}"/>
      <circle cx="36" cy="46" r="3.5" fill="${p.secondary}" stroke="${p.secondary}"/>
    </g>`;
  }
  if (kind === "bridge") {
    return `<g transform="translate(342,18)" fill="none" stroke-width="1.4">
      <rect x="4" y="10" width="26" height="34" rx="4" stroke="${p.border}" fill="${p.surface2}"/>
      <rect x="44" y="16" width="18" height="28" rx="3" stroke="${p.accent}" fill="${p.surface}"/>
      <path d="M30 22h14M30 32h14" stroke="${p.accent}" stroke-dasharray="2.5 2"/>
      <circle cx="53" cy="24" r="2" fill="${p.secondary}"/>
    </g>`;
  }
  if (kind === "cfd") {
    return `<g transform="translate(338,18)" fill="none" stroke-width="1.4">
      <path d="M6 16c18-6 36-6 58 2" stroke="${p.border}"/>
      <path d="M6 27c18-7 36-5 58 3" stroke="${p.accent}"/>
      <path d="M6 39c18-3 36 0 58 4" stroke="${p.border}"/>
      <path d="M22 28c10-6 22-4 30 2-8 2-20 2-30-2Z" fill="${p.accentSoft}" stroke="${p.accent}"/>
    </g>`;
  }
  return `<g transform="translate(338,18)" fill="none" stroke-width="1.5">
    <rect x="4" y="8" width="60" height="40" rx="5" stroke="${p.border}" fill="${p.surface2}"/>
    <polyline points="10,30 20,30 25,18 31,38 37,24 42,30 58,30" stroke="${p.secondary}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="58" cy="30" r="2.2" fill="${p.accent}"/>
  </g>`;
}

function renderHero(mode, p) {
  const phrases = ["Android Systems", "Backend APIs", "IoT Telemetry", "Open Source"];
  const phraseEls = phrases
    .map(
      (txt, idx) =>
        `<text class="role-item r${idx}" x="32" y="128" fill="${p.text}" font-family="${MONO}" font-size="16" font-weight="500">${esc(txt)}</text>`
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="196" viewBox="0 0 720 168" role="img" aria-label="Deekshith G — 3rd-Year B.E CSE Student: Android Systems, Backend APIs, IoT Telemetry, and Open Source, open to internships">
  <style>
    .mesh { animation: meshDrift ${tokens.motion.meshDriftMs}ms ${EASE} infinite alternate; transform-origin: 540px 84px; }
    .pulse { animation: pulseDot ${tokens.motion.pulseMs}ms ease-in-out infinite; }
    .role-item { opacity: 0; animation: roleCycle ${tokens.motion.roleCycleMs}ms ${EASE} infinite; }
    .r0 { animation-delay: 0s; }
    .r1 { animation-delay: 2.5s; }
    .r2 { animation-delay: 5s; }
    .r3 { animation-delay: 7.5s; }
    .static-role { opacity: 0; }
    @keyframes meshDrift {
      0% { transform: translate(0px, 0px) scale(1); }
      100% { transform: translate(-18px, 8px) scale(1.06); }
    }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @keyframes roleCycle {
      0% { opacity: 0; transform: translateY(6px); }
      5%, 22% { opacity: 1; transform: translateY(0px); }
      27%, 100% { opacity: 0; transform: translateY(-4px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .mesh, .pulse, .role-item { animation: none !important; }
      .role-item { opacity: 0 !important; }
      .static-role { opacity: 1 !important; }
      .pulse { opacity: 1 !important; }
    }
  </style>
  <defs>
    <radialGradient id="hero-glow-${mode}" cx="78%" cy="32%" r="55%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.16"/>
      <stop offset="60%" stop-color="${p.secondary}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="${p.surface}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="hero-clip-${mode}">
      <rect x="0.5" y="0.5" width="719" height="167" rx="12"/>
    </clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="719" height="167" rx="12" fill="${p.surface}" stroke="${p.border}"/>
  <g clip-path="url(#hero-clip-${mode})">
    <rect class="mesh" x="260" y="-40" width="520" height="260" fill="url(#hero-glow-${mode})"/>
    <g stroke="${p.border}" stroke-width="1" opacity="0.45">
      <line x1="520" y1="0" x2="520" y2="168"/>
      <line x1="600" y1="0" x2="600" y2="168"/>
      <line x1="480" y1="56" x2="720" y2="56"/>
      <line x1="480" y1="112" x2="720" y2="112"/>
    </g>
  </g>
  <!-- Status pill -->
  <rect x="32" y="24" width="268" height="26" rx="13" fill="${p.surface2}" stroke="${p.border}"/>
  <circle class="pulse" cx="48" cy="37" r="4" fill="${p.secondary}"/>
  <text x="60" y="41" fill="${p.text}" font-family="${MONO}" font-size="12" font-weight="500">3rd-Year CSE · Open to internships</text>

  <text x="688" y="41" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="12">@deekshudevang</text>

  <!-- Large display name -->
  <text x="32" y="92" fill="${p.text}" font-family="${SANS}" font-size="40" font-weight="600" letter-spacing="-1.2">Deekshith G</text>

  <!-- Animated role line + static reduced-motion fallback -->
  <text x="32" y="128" fill="${p.accent}" font-family="${MONO}" font-size="16" font-weight="600">&gt;</text>
  <g transform="translate(18, 0)">
    ${phraseEls}
    <text class="static-role" x="32" y="128" fill="${p.text}" font-family="${MONO}" font-size="16" font-weight="500">Android · Backend · IoT · Open Source</text>
  </g>
  <text x="32" y="150" fill="${p.muted}" font-family="${MONO}" font-size="12">B.E Computer Science &amp; Engineering</text>
</svg>`;
}

function renderSocialPill(s, p) {
  const iconCol =
    s.brandHex === "accent" ? p.accent : s.brandHex === "text" ? p.text : s.brandHex;
  const handleSize = s.handle.length > 18 ? 9.5 : 10.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="202" height="44" viewBox="0 0 212 44" role="img" aria-label="${esc(s.label)} (${esc(s.handle)}) — clickable profile link">
  <rect x="0.5" y="0.5" width="211" height="43" rx="10" fill="${p.surface}" stroke="${p.border}"/>
  <rect x="1" y="10" width="2.5" height="24" rx="1.2" fill="${iconCol}"/>
  ${SOCIAL_ICONS[s.id](iconCol)}
  <text x="40" y="21" fill="${p.text}" font-family="${SANS}" font-size="13" font-weight="600">${esc(s.label)}</text>
  <text x="40" y="34" fill="${p.muted}" font-family="${MONO}" font-size="${handleSize}">${esc(s.handle)}</text>
  <text x="198" y="26" text-anchor="end" fill="${p.accent}" font-family="${MONO}" font-size="14" font-weight="600">↗</text>
</svg>`;
}

function renderAbout(p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="484" height="156" viewBox="0 0 484 156" role="img" aria-label="About Deekshith G: offline-first Android apps, Python/TypeScript backends, IoT pipelines, and 3D engineering tools">
  <rect x="0.5" y="0.5" width="483" height="155" rx="12" fill="${p.surface}" stroke="${p.border}"/>
  <text x="24" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">ABOUT</text>
  <line x1="24" y1="42" x2="460" y2="42" stroke="${p.border}"/>
  <text x="24" y="68" fill="${p.text}" font-family="${SANS}" font-size="14" font-weight="500">3rd-year B.E CSE student engineering offline-first Android apps,</text>
  <text x="24" y="90" fill="${p.text}" font-family="${SANS}" font-size="14" font-weight="500">FastAPI &amp; TypeScript backends, IoT telemetry, and 3D CAD tools.</text>
  <text x="24" y="122" fill="${p.muted}" font-family="${MONO}" font-size="12">Focus: tested codebases, explicit failure states, clean craft.</text>
</svg>`;
}

function renderNow(p) {
  const rows = [
    ["BUILDING", "Nexus-Support · Antigravity IDE", p.secondary],
    ["LEARNING", "PostGIS · Distributed mesh · CFD", p.accent],
    ["SEEKING", "SWE Internships · Open Source", p.text],
  ];
  const rowXml = rows
    .map(([k, v, dotCol], i) => {
      const y = 66 + i * 32;
      return `<rect x="20" y="${y - 14}" width="304" height="24" rx="6" fill="${p.surface2}"/>
  <circle cx="32" cy="${y - 2}" r="3" fill="${dotCol}"/>
  <text x="42" y="${y + 2}" fill="${p.muted}" font-family="${MONO}" font-size="10.5" font-weight="600">${k}</text>
  <text x="114" y="${y + 2}" fill="${p.text}" font-family="${MONO}" font-size="11">${esc(v)}</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="344" height="156" viewBox="0 0 344 156" role="img" aria-label="Current status: building Nexus-Support and Antigravity Mobile IDE, learning PostGIS and CFD, seeking SWE internships">
  <rect x="0.5" y="0.5" width="343" height="155" rx="12" fill="${p.surface}" stroke="${p.border}"/>
  <text x="20" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">NOW</text>
  <text x="324" y="30" text-anchor="end" fill="${p.secondary}" font-family="${MONO}" font-size="11">ACTIVE</text>
  <line x1="20" y1="42" x2="324" y2="42" stroke="${p.border}"/>
  ${rowXml}
</svg>`;
}

function renderProjectCard(proj, idx, p) {
  const delay = idx * tokens.motion.staggerMs;
  let cx = 20;
  const chips = proj.stack
    .map((label) => {
      const w = Math.round(label.length * 6.8 + 16);
      const chip = `<rect x="${cx}" y="124" width="${w}" height="22" rx="6" fill="${p.surface2}" stroke="${p.border}"/>
    <text x="${cx + w / 2}" y="139" text-anchor="middle" fill="${p.text}" font-family="${MONO}" font-size="11">${esc(label)}</text>`;
      cx += w + 8;
      return chip;
    })
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="414" height="161" viewBox="0 0 432 168" role="img" aria-label="${esc(proj.title)} (${esc(proj.visibility)}): ${esc(proj.problem)} Stack: ${esc(proj.stack.join(", "))}">
  <style>
    .card-in {
      animation: cardRise ${tokens.motion.entranceMs}ms ${EASE} ${delay}ms both;
    }
    @keyframes cardRise {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @media (prefers-reduced-motion: reduce) {
      .card-in { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  <g class="card-in">
    <rect x="0.5" y="0.5" width="431" height="167" rx="12" fill="${p.surface}" stroke="${p.border}"/>
    <text x="20" y="34" fill="${p.text}" font-family="${SANS}" font-size="16" font-weight="600">${esc(proj.title)}</text>
    <text x="20" y="54" fill="${p.accent}" font-family="${MONO}" font-size="11">${esc(proj.visibility)} ↗</text>
    ${projectGlyph(proj.glyph, p)}
    <line x1="20" y1="68" x2="324" y2="68" stroke="${p.border}"/>
    <text x="20" y="96" fill="${p.muted}" font-family="${SANS}" font-size="13.5">${esc(proj.problem)}</text>
    ${chips}
  </g>
</svg>`;
}

function renderTechMap(p) {
  const W = 720;
  const PAD = 24;
  const MAX_X = W - PAD;
  const CHIP_H = 24;
  const CHIP_GAP = 7;
  const ROW_STEP = 30;
  let y = 62;
  const blocks = [];

  const drawGroup = (label, items, isExploring = false) => {
    blocks.push(
      `<text x="${PAD}" y="${y}" fill="${isExploring ? p.muted : p.accent}" font-family="${MONO}" font-size="11.5" font-weight="600" letter-spacing="0.8">${esc(label.toUpperCase())}</text>`
    );
    y += 10;
    let x = PAD;
    for (const item of items) {
      const cw = Math.round(item.length * 7.2 + 18);
      if (x + cw > MAX_X) {
        x = PAD;
        y += ROW_STEP;
      }
      const fill = isExploring ? p.bg0 : p.surface2;
      const strokeDash = isExploring ? ' stroke-dasharray="3 2"' : "";
      const txtCol = isExploring ? p.muted : p.text;
      blocks.push(
        `<rect x="${x}" y="${y}" width="${cw}" height="${CHIP_H}" rx="6" fill="${fill}" stroke="${p.border}"${strokeDash}/>` +
          `<text x="${x + cw / 2}" y="${y + 16}" text-anchor="middle" fill="${txtCol}" font-family="${MONO}" font-size="12">${esc(item)}</text>`
      );
      x += cw + CHIP_GAP;
    }
    y += CHIP_H + 22;
  };

  for (const grp of stack.productionGroups) {
    drawGroup(grp.name, grp.items, false);
  }
  blocks.push(`<line x1="${PAD}" y1="${y - 8}" x2="${MAX_X}" y2="${y - 8}" stroke="${p.border}" stroke-dasharray="4 3"/>`);
  y += 12;
  drawGroup(stack.exploring.name, stack.exploring.items, true);

  const H = y + 6;
  const scaledH = Math.round((H * 840) / W);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="${scaledH}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verified tech stack map grouped across Languages, Android and Mobile, Backend and Databases, Web, 3D and Graphics, IoT and Embedded, Engineering and CFD, DevOps and Tools, plus Currently Exploring">
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${p.surface}" stroke="${p.border}"/>
  <text x="${PAD}" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">VERIFIED TECH STACK</text>
  <text x="${MAX_X}" y="30" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="11">EVIDENCE-SCANNED FROM REPOS</text>
  <line x1="${PAD}" y1="40" x2="${MAX_X}" y2="40" stroke="${p.border}"/>
  ${blocks.join("\n  ")}
</svg>`;
}

function renderActivity(p) {
  const stats = [
    ["PUBLIC REPOS", String(activity.publicRepos)],
    ["OWNED REPOS", String(activity.ownRepos)],
    ["TOTAL STARS", String(activity.stars)],
    [
      activity.recentPushCommits !== null ? "RECENT PUSHES" : "FOLLOWERS",
      activity.recentPushCommits !== null
        ? String(activity.recentPushCommits)
        : String(activity.followers),
    ],
  ];
  const statCells = stats
    .map(([lbl, val], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = 24 + col * 144;
      const sy = 64 + row * 52;
      return `<text x="${sx}" y="${sy}" fill="${p.muted}" font-family="${MONO}" font-size="10.5">${esc(lbl)}</text>
  <text x="${sx}" y="${sy + 24}" fill="${p.text}" font-family="${MONO}" font-size="24" font-weight="600">${esc(val)}</text>`;
    })
    .join("\n  ");

  const barX = 340;
  const barY = 62;
  const barW = 356;
  const barH = 10;
  const totalPct = activity.languages.reduce((s, l) => s + l.pct, 0) || 100;
  let cursor = barX;
  const barSegs = activity.languages
    .map((l, idx) => {
      const segW =
        idx === activity.languages.length - 1
          ? Math.max(0, barX + barW - cursor)
          : (l.pct / totalPct) * barW;
      const fill = LANG_COLORS[l.name] || p.accent;
      const rect = `<rect x="${cursor.toFixed(2)}" y="${barY}" width="${segW.toFixed(2)}" height="${barH}" fill="${fill}"/>`;
      cursor += segW;
      return rect;
    })
    .join("");

  const legend = activity.languages
    .map((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * 182;
      const ly = 96 + row * 24;
      const fill = LANG_COLORS[l.name] || p.accent;
      return `<circle cx="${lx + 5}" cy="${ly - 4}" r="4.5" fill="${fill}"/>
  <text x="${lx + 16}" y="${ly}" fill="${p.text}" font-family="${SANS}" font-size="12.5" font-weight="500">${esc(l.name)}</text>
  <text x="${lx + 168}" y="${ly}" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="12.5">${l.pct.toFixed(1)}%</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="205" viewBox="0 0 720 176" role="img" aria-label="GitHub Activity for ${esc(activity.username)}: ${activity.publicRepos} public repos, ${activity.ownRepos} owned repos, ${activity.stars} stars, top languages by byte volume">
  <defs>
    <clipPath id="act-bar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5"/>
    </clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="719" height="175" rx="12" fill="${p.surface}" stroke="${p.border}"/>
  <text x="24" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">GITHUB ACTIVITY</text>
  <text x="696" y="30" text-anchor="end" fill="${p.muted}" font-family="${MONO}" font-size="11">Last push: ${esc(activity.lastPushed)} · Synced ${esc(activity.fetchedAt)}</text>
  <line x1="24" y1="42" x2="696" y2="42" stroke="${p.border}"/>
  <line x1="316" y1="54" x2="316" y2="156" stroke="${p.border}"/>
  ${statCells}
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5" fill="${p.track}"/>
  <g clip-path="url(#act-bar-clip)">${barSegs}</g>
  ${legend}
</svg>`;
}

function renderContact(p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="96" viewBox="0 0 720 82" role="img" aria-label="Connect with Deekshith G for SWE internships, mobile and systems engineering, or open-source collaboration">
  <rect x="0.5" y="0.5" width="719" height="81" rx="12" fill="${p.surface}" stroke="${p.border}"/>
  <text x="24" y="30" fill="${p.accent}" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2">CONNECT</text>
  <text x="24" y="56" fill="${p.text}" font-family="${SANS}" font-size="14">Open to SWE internships, mobile &amp; systems roles, and open-source collaboration.</text>
</svg>`;
}

function renderDivider(mode, p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="12" viewBox="0 0 880 12" role="presentation" aria-hidden="true">
  <style>
    .sweep { animation: sweepLine ${tokens.motion.dividerMs}ms linear infinite; }
    @keyframes sweepLine {
      0% { transform: translateX(-140px); opacity: 0; }
      15% { opacity: 0.9; }
      85% { opacity: 0.9; }
      100% { transform: translateX(880px); opacity: 0; }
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
      <rect x="0" y="5" width="880" height="2"/>
    </clipPath>
  </defs>
  <line x1="0" y1="6" x2="880" y2="6" stroke="${p.border}" stroke-width="1"/>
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

console.log("Built all dark/light SVGs into assets/ from tokens.json + data/*.json");
