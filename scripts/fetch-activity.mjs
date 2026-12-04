#!/usr/bin/env node
/**
 * Fetches verified GitHub public activity, daily event cadence, recent repo actions,
 * and language byte totals into data/activity.json.
 * Uses only Node built-in fetch + fs; never fabricates unavailable numbers.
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

async function fetchContributionCalendar() {
  if (!TOKEN) return null;
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }`;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: USERNAME } }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) return null;
    const flatDays = cal.weeks.flatMap((w) => w.contributionDays);
    // Compute current streak up to today/yesterday from verified calendar days
    let currentStreak = 0;
    let longestStreak = 0;
    let run = 0;
    for (const d of flatDays) {
      if (d.contributionCount > 0) {
        run += 1;
        if (run > longestStreak) longestStreak = run;
      } else {
        run = 0;
      }
    }
    const reversed = [...flatDays].reverse();
    const startIdx = reversed[0]?.contributionCount === 0 ? 1 : 0;
    for (let i = startIdx; i < reversed.length; i++) {
      if (reversed[i].contributionCount > 0) currentStreak += 1;
      else break;
    }
    return {
      totalYearContributions: cal.totalContributions,
      currentStreak,
      longestStreak,
      daily30: flatDays.slice(-14).map((d) => ({
        date: d.date,
        count: d.contributionCount,
      })),
    };
  } catch {
    return null;
  }
}

async function main() {
  const user = await apiGet(`https://api.github.com/users/${USERNAME}`);
  const repos = await apiGet(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed`
  );
  const ownRepos = repos.filter((r) => !r.fork && r.name !== USERNAME);
  const totalStars = repos.reduce((acc, r) => acc + Number(r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((acc, r) => acc + Number(r.forks_count || 0), 0);
  const lastPushed =
    ownRepos.reduce(
      (max, r) => (r.pushed_at && r.pushed_at.slice(0, 10) > max ? r.pushed_at.slice(0, 10) : max),
      ""
    ) || "N/A";

  let recentPushCommits = null;
  let activeEventDays = null;
  let dailyActivity = [];
  let recentEvents = [];

  try {
    const events = await apiGet(
      `https://api.github.com/users/${USERNAME}/events/public?per_page=100`
    );
    recentPushCommits = events
      .filter((e) => e.type === "PushEvent")
      .reduce((sum, e) => sum + Number(e.payload?.size ?? e.payload?.commits?.length ?? 1), 0);

    // Bucket events over last 14 UTC days
    const today = new Date();
    const dayMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000).toISOString().slice(0, 10);
      dayMap[d] = 0;
    }
    const activeDates = new Set();
    for (const e of events) {
      const dt = (e.created_at || "").slice(0, 10);
      if (dt) activeDates.add(dt);
      if (dt in dayMap) {
        const weight =
          e.type === "PushEvent"
            ? Number(e.payload?.size ?? e.payload?.commits?.length ?? 1)
            : 1;
        dayMap[dt] += weight;
      }
    }
    activeEventDays = activeDates.size;
    dailyActivity = Object.entries(dayMap).map(([date, count]) => ({ date, count }));

    // Top 5 distinct recent repo actions for Section 8
    const seen = new Set();
    for (const e of events) {
      const repoName = e.repo?.name || "";
      const dt = (e.created_at || "").slice(0, 10);
      const key = `${dt}:${e.type}:${repoName}`;
      if (!repoName || seen.has(key)) continue;
      seen.add(key);
      let action = "Updated";
      if (e.type === "PushEvent") {
        const n = Number(e.payload?.size ?? e.payload?.commits?.length ?? 1);
        action = `Pushed ${n} commit${n === 1 ? "" : "s"} to`;
      } else if (e.type === "PullRequestEvent") {
        action = `${e.payload?.action === "closed" ? "Merged/closed" : "Opened"} PR in`;
      } else if (e.type === "CreateEvent") {
        action = `Created ${e.payload?.ref_type || "resource"} in`;
      }
      recentEvents.push({
        date: dt,
        action,
        repo: repoName.replace(`${USERNAME}/`, ""),
        url: `https://github.com/${repoName}`,
      });
      if (recentEvents.length >= 5) break;
    }
  } catch {
    recentPushCommits = null;
  }

  const cal = await fetchContributionCalendar();
  if (cal?.daily30?.length) {
    dailyActivity = cal.daily30;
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
    forks: totalForks,
    followers: Number(user.followers ?? 0),
    recentPushCommits,
    activeEventDays,
    totalYearContributions: cal?.totalYearContributions ?? null,
    currentStreak: cal?.currentStreak ?? null,
    longestStreak: cal?.longestStreak ?? null,
    lastPushed,
    dailyActivity,
    recentEvents,
    languages,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log("Updated data/activity.json:", JSON.stringify(payload, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
