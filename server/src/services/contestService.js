const CACHE_TTL_MS = 15 * 60 * 1000;

let cachedPayload = null;
let cacheTimestamp = 0;

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCodeforcesContests() {
  const data = await fetchWithTimeout('https://codeforces.com/api/contest.list?gym=false');
  if (data.status !== 'OK' || !Array.isArray(data.result)) {
    throw new Error('Unexpected Codeforces response');
  }

  return data.result
    .filter((c) => c.phase === 'BEFORE' && c.startTimeSeconds)
    .map((c) => {
      const startTime = new Date(c.startTimeSeconds * 1000);
      const endTime = new Date((c.startTimeSeconds + (c.durationSeconds || 0)) * 1000);
      return {
        id: `cf-${c.id}`,
        title: c.name,
        platform: 'Codeforces',
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationMinutes: Math.round((c.durationSeconds || 0) / 60),
        url: `https://codeforces.com/contests/${c.id}`,
      };
    });
}

async function fetchLeetCodeContests() {
  const query = `
    query upcomingContests {
      topTwoContests {
        title
        titleSlug
        startTime
        duration
      }
    }
  `;
  const data = await fetchWithTimeout('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com/contest/',
    },
    body: JSON.stringify({ query }),
  });

  const list = data?.data?.topTwoContests;
  if (!Array.isArray(list)) {
    throw new Error('Unexpected LeetCode response');
  }

  const nowMs = Date.now();
  return list
    .filter((c) => c.startTime && c.startTime * 1000 > nowMs - 3600 * 1000)
    .map((c) => {
      const startTime = new Date(c.startTime * 1000);
      const endTime = new Date((c.startTime + (c.duration || 5400)) * 1000);
      return {
        id: `lc-${c.titleSlug}`,
        title: c.title,
        platform: 'LeetCode',
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationMinutes: Math.round((c.duration || 5400) / 60),
        url: `https://leetcode.com/contest/${c.titleSlug}`,
      };
    });
}

async function fetchCodeChefContests() {
  const data = await fetchWithTimeout(
    'https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc&offset=0&mode=all'
  );
  const future = data?.future_contests;
  if (!Array.isArray(future)) {
    throw new Error('Unexpected CodeChef response');
  }

  return future.map((c) => {
    const startTime = new Date(c.contest_start_date_iso || c.contest_start_date);
    const endTime = new Date(c.contest_end_date_iso || c.contest_end_date);
    const durationMinutes = Number.isFinite(endTime.getTime() - startTime.getTime())
      ? Math.max(0, Math.round((endTime.getTime() - startTime.getTime()) / 60000))
      : 120;

    return {
      id: `cc-${c.contest_code}`,
      title: c.contest_name,
      platform: 'CodeChef',
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      durationMinutes,
      url: `https://www.codechef.com/${c.contest_code}`,
    };
  });
}

export async function getUpcomingContests({ platform = '', limit = 50, forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedPayload && now - cacheTimestamp < CACHE_TTL_MS) {
    return filterContests(cachedPayload, { platform, limit });
  }

  const [lcRes, cfRes, ccRes] = await Promise.allSettled([
    fetchLeetCodeContests(),
    fetchCodeforcesContests(),
    fetchCodeChefContests(),
  ]);

  const sources = {
    LeetCode: lcRes.status === 'fulfilled' ? 'live' : 'unavailable',
    Codeforces: cfRes.status === 'fulfilled' ? 'live' : 'unavailable',
    CodeChef: ccRes.status === 'fulfilled' ? 'live' : 'unavailable',
  };

  const combined = [
    ...(lcRes.status === 'fulfilled' ? lcRes.value : []),
    ...(cfRes.status === 'fulfilled' ? cfRes.value : []),
    ...(ccRes.status === 'fulfilled' ? ccRes.value : []),
  ]
    .filter((c) => new Date(c.startTime).getTime() > now - 3600 * 1000)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  cachedPayload = {
    contests: combined,
    sources,
    fetchedAt: new Date().toISOString(),
  };
  cacheTimestamp = now;

  return filterContests(cachedPayload, { platform, limit });
}

function filterContests(payload, { platform, limit }) {
  let contests = payload.contests;
  if (platform && ['LeetCode', 'Codeforces', 'CodeChef'].includes(platform)) {
    contests = contests.filter((c) => c.platform === platform);
  }
  return {
    contests: contests.slice(0, limit),
    sources: payload.sources,
    fetchedAt: payload.fetchedAt,
  };
}
