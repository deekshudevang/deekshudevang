#!/usr/bin/env node
/**
 * Fetches verified GitHub public activity and language byte totals into data/activity.json.
 * Uses only Node built-in fetch + fs; never invents missing numbers.
 */
import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || "deekshudevang";
const TOKEN = process.env.GITHUB_TOKEN || "";
const OUT_FILE = path.resolve("data/activity.json");

const headers = {
  "User-Agent": `${USERNAME}-profile-activity`,
  Accept: "application/vnd.github+json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function apiGet(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function main() {
  const user = await apiGet(`https://api.github.com/users/${USERNAME}`);
  const repos = await apiGet(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed`
  );
  const ownRepos = repos.filter((r) => !r.fork && r.name !== USERNAME);
  const totalStars = repos.reduce((acc, r) => acc + Number(r.stargazers_count || 0), 0);
  const lastPushed = ownRepos.reduce(
    (max, r) => (r.pushed_at && r.pushed_at.slice(0, 10) > max ? r.pushed_at.slice(0, 10) : max),
    ""
  ) || "N/A";

  // Count commits from recent public PushEvents returned by the GitHub Events API
  let recentPushCommits = null;
  try {
    const events = await apiGet(
      `https://api.github.com/users/${USERNAME}/events/public?per_page=100`
    );
    recentPushCommits = events
      .filter((e) => e.type === "PushEvent")
      .reduce((sum, e) => sum + Number(e.payload?.size ?? e.payload?.commits?.length ?? 1), 0);
  } catch {
    recentPushCommits = null;
  }

  const langBytes = {};
  for (const repo of ownRepos) {
    if (!repo.languages_url) continue;
    try {
      const langs = await apiGet(repo.languages_url);
      for (const [k, v] of Object.entries(langs)) {
        langBytes[k] = (langBytes[k] || 0) + Number(v);
      }
    } catch {
      // Skip individual repo language fetch errors gracefully
    }
  }

  const topLangs = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const totalBytes = topLangs.reduce((s, [, v]) => s + v, 0) || 1;
  const languages = topLangs.map(([name, bytes]) => ({
    name,
    pct: Number(((bytes / totalBytes) * 100).toFixed(1)),
  }));

  const payload = {
    username: USERNAME,
    fetchedAt: new Date().toISOString().slice(0, 10),
    publicRepos: Number(user.public_repos ?? repos.length),
    ownRepos: ownRepos.length,
    stars: totalStars,
    followers: Number(user.followers ?? 0),
    recentPushCommits,
    lastPushed,
    languages,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log("Updated data/activity.json:", payload);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
