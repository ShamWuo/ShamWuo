const CACHE = new Map();
const TTL_MS = 15 * 60 * 1000; // 15 minutes

function getCached(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expires) {
    CACHE.delete(key);
    return null;
  }
  return hit.value;
}

function setCached(key, value, ttlMs = TTL_MS) {
  CACHE.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}

function ghHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "gitskin-boulder-sunset/1.0",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchUserProfile(username) {
  const user = (username || "ShamWuo").trim();
  const key = `profile:${user.toLowerCase()}`;
  const cached = getCached(key);
  if (cached) return cached;

  try {
    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(user)}`, {
        headers: ghHeaders(),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated`,
        { headers: ghHeaders() }
      ),
    ]);

    if (!uRes.ok) {
      throw new Error(`GitHub user API returned ${uRes.status}`);
    }

    const u = await uRes.json();
    const repos = rRes.ok ? await rRes.json() : [];
    const totalStars = Array.isArray(repos)
      ? repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0)
      : 0;

    // Fetch avatar as data URI so GitHub Camo renders it reliably
    let avatarDataUri = null;
    if (u.avatar_url) {
      try {
        const avRes = await fetch(`${u.avatar_url}&s=160`);
        if (avRes.ok) {
          const buf = Buffer.from(await avRes.arrayBuffer());
          const mime = avRes.headers.get("content-type") || "image/png";
          avatarDataUri = `data:${mime};base64,${buf.toString("base64")}`;
        }
      } catch {
        avatarDataUri = null;
      }
    }

    return setCached(key, {
      login: u.login || user,
      name: u.name || u.login || user,
      bio: u.bio || "Software developer",
      location: u.location || "Boulder, CO",
      blog: u.blog || "",
      followers: u.followers || 0,
      following: u.following || 0,
      publicRepos: u.public_repos || 0,
      totalStars,
      avatarDataUri,
      createdAt: u.created_at,
    });
  } catch (err) {
    return {
      login: user,
      name: user,
      bio: "Software developer",
      location: "Boulder, CO",
      blog: "",
      followers: 0,
      following: 0,
      publicRepos: 0,
      totalStars: 0,
      avatarDataUri: null,
      error: err.message,
    };
  }
}

export async function fetchRepo(username, repoName) {
  const user = (username || "ShamWuo").trim();
  const repo = (repoName || "").trim();
  const key = `repo:${user.toLowerCase()}/${repo.toLowerCase()}`;
  const cached = getCached(key);
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}`,
      { headers: ghHeaders() }
    );
    if (!res.ok) throw new Error(`GitHub repo API returned ${res.status}`);
    const d = await res.json();
    return setCached(key, {
      name: d.name || repo,
      fullName: d.full_name || `${user}/${repo}`,
      description: d.description || "",
      language: d.language || "Code",
      stars: d.stargazers_count || 0,
      forks: d.forks_count || 0,
      homepage: d.homepage || "",
      pushedAt: d.pushed_at || d.updated_at || "",
      topics: Array.isArray(d.topics) ? d.topics : [],
    });
  } catch {
    return {
      name: repo || "Repository",
      fullName: `${user}/${repo}`,
      description: "",
      language: "TypeScript",
      stars: 0,
      forks: 0,
      homepage: "",
      pushedAt: "",
      topics: [],
    };
  }
}

function computeStreaks(days) {
  let longest = 0;
  let current = 0;
  let run = 0;
  for (const d of days) {
    if (d.count > 0) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }
  // Current streak (allowing today to be 0 if yesterday was active)
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i -= 1;
  while (i >= 0 && days[i].count > 0) {
    current += 1;
    i -= 1;
  }
  return { current, longest };
}

function buildFallbackDays() {
  // Deterministic subtle wave if offline / API unavailable
  const days = [];
  const now = new Date();
  for (let i = 363; i >= 0; i--) {
    const dt = new Date(now.getTime() - i * 86400000);
    const seed = (i * 17 + 13) % 19;
    const count = seed < 7 ? 0 : seed < 12 ? 1 : seed < 15 ? 3 : seed < 18 ? 6 : 11;
    const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;
    days.push({ date: dt.toISOString().slice(0, 10), count, level });
  }
  return days;
}

export async function fetchContributions(username) {
  const user = (username || "ShamWuo").trim();
  const key = `contrib:${user.toLowerCase()}`;
  const cached = getCached(key);
  if (cached) return cached;

  // 1. Prefer official GitHub GraphQL API if GITHUB_TOKEN is set
  if (process.env.GITHUB_TOKEN) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                  }
                }
              }
            }
          }
        }`;
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          ...ghHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { login: user } }),
      });
      if (res.ok) {
        const json = await res.json();
        const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
        if (cal?.weeks) {
          const levelMap = {
            NONE: 0,
            FIRST_QUARTILE: 1,
            SECOND_QUARTILE: 2,
            THIRD_QUARTILE: 3,
            FOURTH_QUARTILE: 4,
          };
          const days = [];
          for (const w of cal.weeks) {
            for (const d of w.contributionDays) {
              days.push({
                date: d.date,
                count: d.contributionCount,
                level: levelMap[d.contributionLevel] ?? 0,
              });
            }
          }
          const streaks = computeStreaks(days);
          return setCached(key, {
            total: cal.totalContributions,
            days: days.slice(-364),
            ...streaks,
            source: "github-graphql",
          });
        }
      }
    } catch {
      // fall through to public API
    }
  }

  // 2. Public fallback API (no token required!)
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`,
      { headers: { "User-Agent": "gitskin-boulder-sunset/1.0" } }
    );
    if (res.ok) {
      const json = await res.json();
      const raw = Array.isArray(json.contributions) ? json.contributions : [];
      if (raw.length > 0) {
        const days = raw.slice(-364).map((d) => ({
          date: d.date,
          count: Number(d.count) || 0,
          level: Math.min(4, Math.max(0, Number(d.level) || 0)),
        }));
        const total =
          json?.total?.lastYear ??
          days.reduce((sum, d) => sum + d.count, 0);
        const streaks = computeStreaks(days);
        return setCached(key, {
          total,
          days,
          ...streaks,
          source: "public-contributions-api",
        });
      }
    }
  } catch {
    // fall through
  }

  // 3. Offline fallback
  const days = buildFallbackDays();
  const total = days.reduce((s, d) => s + d.count, 0);
  return setCached(
    key,
    { total, days, ...computeStreaks(days), source: "fallback" },
    60 * 1000
  );
}
