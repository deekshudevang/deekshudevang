#!/usr/bin/env python3
"""Generate dark/light GitHub stats and language SVGs using stdlib only."""

from __future__ import annotations

import html
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

USERNAME = os.environ.get("GITHUB_USERNAME", "deekshudevang")
OUT_DIR = Path(os.environ.get("STATS_OUT_DIR", "assets"))

THEMES = {
    "dark": {
        "bg": "#161B22",
        "border": "#30363D",
        "text": "#F0F6FC",
        "muted": "#8B949E",
        "accent": "#38BDF8",
        "track": "#21262D",
    },
    "light": {
        "bg": "#F6F8FA",
        "border": "#D0D7DE",
        "text": "#1F2328",
        "muted": "#57606A",
        "accent": "#0369A1",
        "track": "#E5E7EB",
    },
}

LANG_COLORS = {
    "TypeScript": "#3178C6",
    "Kotlin": "#A97BFF",
    "Python": "#3572A5",
    "C++": "#F34B7D",
    "JavaScript": "#F1E05A",
    "C": "#555555",
    "HTML": "#E34C26",
    "CSS": "#563D7C",
    "Shell": "#89E051",
    "Rust": "#DEA584",
}

FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'


def api_get(url: str, token: str | None) -> object:
    headers = {
        "User-Agent": f"{USERNAME}-profile-stats",
        "Accept": "application/vnd.github+json",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_github_data(username: str, token: str | None) -> dict:
    user = api_get(f"https://api.github.com/users/{username}", token)
    repos = api_get(
        f"https://api.github.com/users/{username}/repos?per_page=100&type=owner&sort=pushed",
        token,
    )
    own_repos = [r for r in repos if not r.get("fork") and r.get("name") != username]
    total_stars = sum(int(r.get("stargazers_count", 0)) for r in repos)
    total_forks = sum(int(r.get("forks_count", 0)) for r in repos)
    last_pushed = max((r.get("pushed_at", "")[:10] for r in own_repos), default="N/A")

    lang_bytes: dict[str, int] = {}
    for repo in own_repos:
        lang_url = repo.get("languages_url")
        if not lang_url:
            continue
        try:
            langs = api_get(lang_url, token)
            for lang, count in langs.items():
                lang_bytes[lang] = lang_bytes.get(lang, 0) + int(count)
        except urllib.error.HTTPError:
            continue

    top_langs = sorted(lang_bytes.items(), key=lambda kv: kv[1], reverse=True)[:6]
    total_bytes = sum(v for _, v in top_langs) or 1
    lang_pcts = [
        (name, round((count / total_bytes) * 100, 1))
        for name, count in top_langs
    ]

    return {
        "username": username,
        "public_repos": int(user.get("public_repos", len(repos))),
        "own_repos": len(own_repos),
        "stars": total_stars,
        "forks": total_forks,
        "followers": int(user.get("followers", 0)),
        "last_pushed": last_pushed,
        "top_langs": lang_pcts,
    }


def render_stats_svg(data: dict, palette: dict) -> str:
    metrics = [
        ("Public Repos", str(data["public_repos"])),
        ("Original Projects", str(data["own_repos"])),
        ("Total Stars", str(data["stars"])),
        ("Followers", str(data["followers"])),
    ]
    cells = []
    coords = [(24, 62), (214, 62), (24, 114), (214, 114)]
    for (label, value), (x, y) in zip(metrics, coords):
        cells.append(
            f'<text x="{x}" y="{y}" fill="{palette["muted"]}" font-family="{FONT_SANS}" font-size="12">{html.escape(label)}</text>'
            f'<text x="{x}" y="{y + 24}" fill="{palette["text"]}" font-family="{FONT_MONO}" font-size="22" font-weight="600">{html.escape(value)}</text>'
        )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="412" height="176" viewBox="0 0 412 176" role="img" aria-label="GitHub statistics for {html.escape(data["username"])}">
  <rect x="0.5" y="0.5" width="411" height="175" rx="10" fill="{palette["bg"]}" stroke="{palette["border"]}"/>
  <text x="24" y="32" fill="{palette["accent"]}" font-family="{FONT_MONO}" font-size="12" font-weight="600">GITHUB SNAPSHOT</text>
  <text x="388" y="32" text-anchor="end" fill="{palette["muted"]}" font-family="{FONT_MONO}" font-size="11">Last push: {html.escape(data["last_pushed"])}</text>
  <line x1="24" y1="42" x2="388" y2="42" stroke="{palette["border"]}" stroke-width="1"/>
  {"".join(cells)}
</svg>
'''


def render_langs_svg(data: dict, palette: dict) -> str:
    bar_x, bar_y, bar_w, bar_h = 24, 58, 364, 10
    cursor = float(bar_x)
    segments = []
    langs = data["top_langs"] or [("N/A", 100.0)]
    total_pct = sum(p for _, p in langs) or 100.0

    for idx, (name, pct) in enumerate(langs):
        seg_w = (pct / total_pct) * bar_w
        if idx == len(langs) - 1:
            seg_w = max(0.0, (bar_x + bar_w) - cursor)
        color = LANG_COLORS.get(name, palette["accent"])
        segments.append(
            f'<rect x="{cursor:.2f}" y="{bar_y}" width="{seg_w:.2f}" height="{bar_h}" fill="{color}"/>'
        )
        cursor += seg_w

    legend_items = []
    for idx, (name, pct) in enumerate(langs[:6]):
        col = idx % 2
        row = idx // 2
        lx = 24 + col * 190
        ly = 94 + row * 26
        color = LANG_COLORS.get(name, palette["accent"])
        legend_items.append(
            f'<circle cx="{lx + 5}" cy="{ly - 4}" r="4.5" fill="{color}"/>'
            f'<text x="{lx + 16}" y="{ly}" fill="{palette["text"]}" font-family="{FONT_SANS}" font-size="12" font-weight="500">{html.escape(name)}</text>'
            f'<text x="{lx + 172}" y="{ly}" text-anchor="end" fill="{palette["muted"]}" font-family="{FONT_MONO}" font-size="12">{pct:.1f}%</text>'
        )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="412" height="176" viewBox="0 0 412 176" role="img" aria-label="Top programming languages by code volume for {html.escape(data["username"])}">
  <defs>
    <clipPath id="bar-clip">
      <rect x="{bar_x}" y="{bar_y}" width="{bar_w}" height="{bar_h}" rx="5"/>
    </clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="411" height="175" rx="10" fill="{palette["bg"]}" stroke="{palette["border"]}"/>
  <text x="24" y="32" fill="{palette["accent"]}" font-family="{FONT_MONO}" font-size="12" font-weight="600">TOP LANGUAGES (BY CODE VOLUME)</text>
  <line x1="24" y1="42" x2="388" y2="42" stroke="{palette["border"]}" stroke-width="1"/>
  <rect x="{bar_x}" y="{bar_y}" width="{bar_w}" height="{bar_h}" rx="5" fill="{palette["track"]}"/>
  <g clip-path="url(#bar-clip)">{"".join(segments)}</g>
  {"".join(legend_items)}
</svg>
'''


def self_test() -> None:
    sample = {
        "username": "testuser",
        "public_repos": 10,
        "own_repos": 8,
        "stars": 5,
        "followers": 3,
        "last_pushed": "2026-12-01",
        "top_langs": [("TypeScript", 52.3), ("Kotlin", 30.2), ("Python", 17.5)],
    }
    for mode, pal in THEMES.items():
        s = render_stats_svg(sample, pal)
        l = render_langs_svg(sample, pal)
        assert "<svg" in s and "testuser" in s and "52.3%" in l, f"Self-test failed for {mode}"
    print("self-test passed")


def main() -> int:
    if "--self-test" in sys.argv:
        self_test()
        return 0

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    token = os.environ.get("STATS_TOKEN") or os.environ.get("GITHUB_TOKEN")
    data = fetch_github_data(USERNAME, token)

    for mode, palette in THEMES.items():
        (OUT_DIR / f"stats-{mode}.svg").write_text(render_stats_svg(data, palette), encoding="utf-8")
        (OUT_DIR / f"langs-{mode}.svg").write_text(render_langs_svg(data, palette), encoding="utf-8")

    print(f"Generated stats and langs SVGs for {USERNAME}: {data}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
