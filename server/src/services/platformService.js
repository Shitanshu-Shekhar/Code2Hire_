import { PlatformProfile } from '../models/PlatformProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { generatePlatformInsightsWithAI } from './aiService.js';

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache window to avoid hammering public APIs
const REQUEST_TIMEOUT_MS = 8500;
const DAY_MS = 24 * 60 * 60 * 1000;

let customFetchers = null;

export function setPlatformFetchersForTesting(fetchers) {
  customFetchers = fetchers;
}

function normalizeTitleKey(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function toUtcDateKey(epochSecondsOrMs, isMs = false) {
  const ms = isMs ? Number(epochSecondsOrMs) : Number(epochSecondsOrMs) * 1000;
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString().slice(0, 10);
}

async function fetchJsonWithTimeout(url, options = {}, retries = 1) {
  let attempt = 0;
  while (attempt <= retries) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      const text = await response.text();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if ((response.status === 429 || response.status === 503) && attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
        attempt += 1;
        continue;
      }

      return { ok: response.ok, status: response.status, data: json };
    } catch (err) {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 500));
        attempt += 1;
        continue;
      }
      if (err?.name === 'AbortError') {
        throw new ApiError(504, 'Platform API request timed out. Please try again.');
      }
      throw new ApiError(502, `Unable to reach external platform API: ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new ApiError(502, 'Platform API request failed after retries.');
}

async function fetchLiveLeetCodeProfile(username) {
  if (customFetchers?.fetchLeetCode) {
    return customFetchers.fetchLeetCode(username);
  }

  const trimmed = String(username || '').trim();
  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          ranking
          reputation
          userAvatar
        }
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
          totalSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        userCalendar {
          submissionCalendar
          streak
          totalActiveDays
        }
        tagProblemCounts {
          fundamental {
            tagName
            problemsSolved
          }
          intermediate {
            tagName
            problemsSolved
          }
          advanced {
            tagName
            problemsSolved
          }
        }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        topPercentage
      }
      userContestRankingHistory(username: $username) {
        attended
        rating
        ranking
        problemsSolved
        totalProblems
        contest {
          title
          startTime
        }
      }
      recentAcSubmissionList(username: $username, limit: 20) {
        id
        title
        titleSlug
        timestamp
      }
    }
  `;

  const res = await fetchJsonWithTimeout('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com',
      'User-Agent': 'Code2Hire-CP-Analyzer/1.0',
    },
    body: JSON.stringify({ query, variables: { username: trimmed } }),
  });

  if (!res.ok) {
    if (res.status === 429) {
      throw new ApiError(429, 'LeetCode API rate limit reached. Please retry in a few moments.');
    }
    throw new ApiError(502, `LeetCode API returned status ${res.status}.`);
  }

  const matchedUser = res.data?.data?.matchedUser;
  if (!matchedUser) {
    throw new ApiError(404, `LeetCode user "${trimmed}" was not found.`);
  }

  const acList = matchedUser.submitStats?.acSubmissionNum || [];
  const totalList = matchedUser.submitStats?.totalSubmissionNum || [];

  const getCount = (arr, diff) => arr.find((item) => item.difficulty === diff)?.count ?? 0;
  const getSubs = (arr, diff) => arr.find((item) => item.difficulty === diff)?.submissions ?? 0;

  const totalSolved = getCount(acList, 'All');
  const easySolved = getCount(acList, 'Easy');
  const mediumSolved = getCount(acList, 'Medium');
  const hardSolved = getCount(acList, 'Hard');
  const acceptedSubmissions = getSubs(acList, 'All');
  const totalSubmissions = getSubs(totalList, 'All');
  const acceptanceRate =
    totalSubmissions > 0
      ? Math.round((acceptedSubmissions / totalSubmissions) * 1000) / 10
      : null;

  const contestInfo = res.data?.data?.userContestRanking || null;
  const rawHistory = Array.isArray(res.data?.data?.userContestRankingHistory)
    ? res.data.data.userContestRankingHistory.filter((c) => c && c.attended)
    : [];

  // Sort oldest -> newest to compute ratingBefore cleanly
  const chronologicalHistory = [...rawHistory].sort(
    (a, b) => (a.contest?.startTime || 0) - (b.contest?.startTime || 0)
  );
  const contestHistory = [];
  let prevRating = 1500;
  for (const item of chronologicalHistory) {
    const ratingAfter = Math.round(item.rating || prevRating);
    const ratingBefore = prevRating;
    contestHistory.push({
      contestId: `${item.contest?.title || 'lc'}-${item.contest?.startTime || ''}`,
      contestName: item.contest?.title || 'LeetCode Contest',
      platform: 'LeetCode',
      date: item.contest?.startTime ? new Date(item.contest.startTime * 1000).toISOString() : null,
      rank: item.ranking ?? null,
      ratingBefore,
      ratingAfter,
      ratingChange: ratingAfter - ratingBefore,
      problemsSolved: item.problemsSolved ?? null,
      totalProblems: item.totalProblems ?? null,
      url: 'https://leetcode.com/contest/',
    });
    prevRating = ratingAfter;
  }
  contestHistory.reverse(); // newest first for UI

  // Parse calendar JSON string into UTC YYYY-MM-DD counts
  const activityCalendar = {};
  const rawCalStr = matchedUser.userCalendar?.submissionCalendar;
  if (typeof rawCalStr === 'string' && rawCalStr.trim()) {
    try {
      const parsedCal = JSON.parse(rawCalStr);
      for (const [tsSec, count] of Object.entries(parsedCal)) {
        const key = toUtcDateKey(Number(tsSec), false);
        if (key && Number(count) > 0) {
          activityCalendar[key] = (activityCalendar[key] || 0) + Number(count);
        }
      }
    } catch {
      // ignore malformed calendar string safely
    }
  }

  // Merge topic tag counts
  const tagMap = new Map();
  const tagGroups = [
    ...(matchedUser.tagProblemCounts?.fundamental || []),
    ...(matchedUser.tagProblemCounts?.intermediate || []),
    ...(matchedUser.tagProblemCounts?.advanced || []),
  ];
  for (const t of tagGroups) {
    if (!t?.tagName || !t.problemsSolved) continue;
    tagMap.set(t.tagName, Math.max(tagMap.get(t.tagName) || 0, Number(t.problemsSolved)));
  }
  const topicTags = Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  const rawRecent = Array.isArray(res.data?.data?.recentAcSubmissionList)
    ? res.data.data.recentAcSubmissionList
    : [];
  const recentSubmissions = rawRecent.map((sub) => ({
    id: String(sub.id || `${sub.titleSlug}-${sub.timestamp}`),
    title: sub.title,
    titleSlug: sub.titleSlug,
    platform: 'LeetCode',
    difficulty: null, // Not exposed on recentAcSubmissionList without per-problem query
    submittedAt: sub.timestamp ? new Date(Number(sub.timestamp) * 1000).toISOString() : null,
    url: sub.titleSlug ? `https://leetcode.com/problems/${sub.titleSlug}/` : 'https://leetcode.com/problemset/',
  }));

  const solvedTitles = recentSubmissions.map((s) => s.title).filter(Boolean);

  return {
    username: matchedUser.username,
    profileUrl: `https://leetcode.com/u/${encodeURIComponent(matchedUser.username)}/`,
    avatar: matchedUser.profile?.userAvatar || null,
    globalRanking: matchedUser.profile?.ranking || null,
    reputation: matchedUser.profile?.reputation ?? null,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    totalSubmissions: totalSubmissions || null,
    acceptedSubmissions: acceptedSubmissions || null,
    acceptanceRate,
    contestRating: contestInfo?.rating ? Math.round(contestInfo.rating) : null,
    contestsAttended: contestInfo?.attendedContestsCount ?? contestHistory.length,
    contestGlobalRanking: contestInfo?.globalRanking ?? null,
    topPercentage:
      typeof contestInfo?.topPercentage === 'number'
        ? Math.round(contestInfo.topPercentage * 100) / 100
        : null,
    streak: matchedUser.userCalendar?.streak ?? null,
    totalActiveDays: matchedUser.userCalendar?.totalActiveDays ?? null,
    contestHistory,
    topicTags,
    recentSubmissions,
    solvedTitles,
    activityCalendar,
    dataNotes: [
      recentSubmissions.length === 0
        ? 'Recent accepted submissions list was not exposed or has no recent activity.'
        : null,
      !contestInfo ? 'No rated LeetCode contests participated yet.' : null,
    ].filter(Boolean),
  };
}

async function fetchLiveCodeforcesProfile(handle) {
  if (customFetchers?.fetchCodeforces) {
    return customFetchers.fetchCodeforces(handle);
  }

  const trimmed = String(handle || '').trim();
  const infoRes = await fetchJsonWithTimeout(
    `https://codeforces.com/api/user.info?handles=${encodeURIComponent(trimmed)}`
  );

  if (!infoRes.ok || infoRes.data?.status !== 'OK' || !Array.isArray(infoRes.data?.result)) {
    const comment = String(infoRes.data?.comment || '');
    if (infoRes.status === 400 || comment.toLowerCase().includes('not found')) {
      throw new ApiError(404, `Codeforces handle "${trimmed}" was not found.`);
    }
    if (infoRes.status === 429 || infoRes.status === 503) {
      throw new ApiError(429, 'Codeforces API rate limit reached. Please retry in a moment.');
    }
    throw new ApiError(502, `Codeforces API error: ${comment || `HTTP ${infoRes.status}`}`);
  }

  const userInfo = infoRes.data.result[0];
  const canonicalHandle = userInfo.handle || trimmed;

  // Gentle spacing before hitting rating and status endpoints on Codeforces API
  await new Promise((r) => setTimeout(r, 250));
  const ratingRes = await fetchJsonWithTimeout(
    `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(canonicalHandle)}`
  );

  await new Promise((r) => setTimeout(r, 250));
  const statusRes = await fetchJsonWithTimeout(
    `https://codeforces.com/api/user.status?handle=${encodeURIComponent(canonicalHandle)}&from=1&count=2000`
  );

  const ratingRows =
    ratingRes.ok && ratingRes.data?.status === 'OK' && Array.isArray(ratingRes.data?.result)
      ? ratingRes.data.result
      : [];
  const submissions =
    statusRes.ok && statusRes.data?.status === 'OK' && Array.isArray(statusRes.data?.result)
      ? statusRes.data.result
      : [];

  // Process submissions for solved count, difficulty distribution, tags, heatmap & recent accepted
  const uniqueSolvedMap = new Map();
  const contestSolveCount = new Map();
  const topicMap = new Map();
  const activityCalendar = {};
  const recentSubmissions = [];
  let acceptedSubmissionsCount = 0;
  let oldestSubmissionSec = Infinity;

  for (const sub of submissions) {
    if (sub.creationTimeSeconds) {
      if (sub.creationTimeSeconds < oldestSubmissionSec) {
        oldestSubmissionSec = sub.creationTimeSeconds;
      }
      const key = toUtcDateKey(sub.creationTimeSeconds, false);
      if (key) {
        activityCalendar[key] = (activityCalendar[key] || 0) + 1;
      }
    }

    if (sub.verdict !== 'OK' || !sub.problem) continue;
    acceptedSubmissionsCount += 1;

    const probKey = sub.problem.contestId
      ? `${sub.problem.contestId}-${sub.problem.index || sub.problem.name}`
      : sub.problem.name;

    if (sub.author?.participantType === 'CONTESTANT' && sub.contestId) {
      if (!contestSolveCount.has(sub.contestId)) {
        contestSolveCount.set(sub.contestId, new Set());
      }
      contestSolveCount.get(sub.contestId).add(probKey);
    }

    if (!uniqueSolvedMap.has(probKey)) {
      uniqueSolvedMap.set(probKey, {
        title: sub.problem.name,
        rating: sub.problem.rating ?? null,
        tags: Array.isArray(sub.problem.tags) ? sub.problem.tags : [],
      });

      for (const tag of sub.problem.tags || []) {
        topicMap.set(tag, (topicMap.get(tag) || 0) + 1);
      }
    }

    if (recentSubmissions.length < 20) {
      const cId = sub.problem.contestId;
      const idx = sub.problem.index;
      recentSubmissions.push({
        id: String(sub.id),
        title: cId && idx ? `${cId}${idx}. ${sub.problem.name}` : sub.problem.name,
        rawTitle: sub.problem.name,
        platform: 'Codeforces',
        problemRating: sub.problem.rating ?? null,
        tags: Array.isArray(sub.problem.tags) ? sub.problem.tags.slice(0, 4) : [],
        language: sub.programmingLanguage || 'N/A',
        submittedAt: sub.creationTimeSeconds
          ? new Date(sub.creationTimeSeconds * 1000).toISOString()
          : null,
        url:
          cId && idx
            ? `https://codeforces.com/problemset/problem/${cId}/${idx}`
            : 'https://codeforces.com/problemset',
      });
    }
  }

  let easySolved = 0;
  let mediumSolved = 0;
  let hardSolved = 0;
  let unratedSolved = 0;
  const ratingBuckets = {
    '800-1000': 0,
    '1100-1300': 0,
    '1400-1600': 0,
    '1700-1900': 0,
    '2000+': 0,
    Unrated: 0,
  };
  const solvedTitles = [];

  for (const item of uniqueSolvedMap.values()) {
    if (item.title && solvedTitles.length < 400) {
      solvedTitles.push(item.title);
    }
    const r = item.rating;
    if (typeof r !== 'number') {
      unratedSolved += 1;
      ratingBuckets.Unrated += 1;
    } else {
      if (r <= 1100) easySolved += 1;
      else if (r <= 1500) mediumSolved += 1;
      else hardSolved += 1;

      if (r <= 1000) ratingBuckets['800-1000'] += 1;
      else if (r <= 1300) ratingBuckets['1100-1300'] += 1;
      else if (r <= 1600) ratingBuckets['1400-1600'] += 1;
      else if (r <= 1900) ratingBuckets['1700-1900'] += 1;
      else ratingBuckets['2000+'] += 1;
    }
  }

  const contestHistory = ratingRows
    .map((row) => {
      const coveredBySubmissionWindow =
        Number.isFinite(oldestSubmissionSec) &&
        row.ratingUpdateTimeSeconds >= oldestSubmissionSec;
      const solvedInContest = coveredBySubmissionWindow
        ? (contestSolveCount.get(row.contestId)?.size ?? 0)
        : null;

      return {
        contestId: String(row.contestId),
        contestName: row.contestName,
        platform: 'Codeforces',
        date: row.ratingUpdateTimeSeconds
          ? new Date(row.ratingUpdateTimeSeconds * 1000).toISOString()
          : null,
        rank: row.rank ?? null,
        ratingBefore: row.oldRating ?? null,
        ratingAfter: row.newRating ?? null,
        ratingChange:
          typeof row.newRating === 'number' && typeof row.oldRating === 'number'
            ? row.newRating - row.oldRating
            : null,
        problemsSolved: solvedInContest,
        totalProblems: null,
        url: `https://codeforces.com/contest/${row.contestId}`,
      };
    })
    .reverse(); // newest first

  const topicTags = Array.from(topicMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  return {
    username: canonicalHandle,
    profileUrl: `https://codeforces.com/profile/${encodeURIComponent(canonicalHandle)}`,
    avatar: userInfo.titlePhoto || userInfo.avatar || null,
    rating: typeof userInfo.rating === 'number' ? userInfo.rating : null,
    maxRating: typeof userInfo.maxRating === 'number' ? userInfo.maxRating : null,
    rank: userInfo.rank || null,
    maxRank: userInfo.maxRank || null,
    organization: userInfo.organization || null,
    country: userInfo.country || null,
    totalContests: contestHistory.length,
    totalSolved: uniqueSolvedMap.size,
    totalSubmissions: submissions.length,
    acceptedSubmissions: acceptedSubmissionsCount,
    acceptanceRate:
      submissions.length > 0
        ? Math.round((acceptedSubmissionsCount / submissions.length) * 1000) / 10
        : null,
    difficultyBreakdown: {
      easy: easySolved,
      medium: mediumSolved,
      hard: hardSolved,
      unrated: unratedSolved,
    },
    ratingBuckets,
    topicTags,
    contestHistory,
    recentSubmissions,
    solvedTitles,
    activityCalendar,
    dataNotes: [
      submissions.length >= 2000
        ? 'Solved count and submission breakdown computed from latest 2,000 Codeforces submissions.'
        : 'Solved count computed from available public Codeforces submissions.',
    ],
  };
}

async function getOrCreateProfile(userId) {
  let profile = await PlatformProfile.findOne({ userId });
  if (!profile) {
    profile = await PlatformProfile.create({ userId });
  }
  return profile;
}

function isCacheFresh(syncedAt) {
  if (!syncedAt) return false;
  return Date.now() - new Date(syncedAt).getTime() < CACHE_TTL_MS;
}

export async function verifyPlatformUsername({ platform, username }) {
  const clean = String(username || '').trim();
  if (!clean) {
    throw new ApiError(400, 'Please enter a username or handle to verify.');
  }
  if (platform === 'leetcode') {
    const data = await fetchLiveLeetCodeProfile(clean);
    return {
      verified: true,
      platform: 'leetcode',
      username: data.username,
      summary: {
        totalSolved: data.totalSolved,
        contestRating: data.contestRating,
      },
    };
  }
  if (platform === 'codeforces') {
    const data = await fetchLiveCodeforcesProfile(clean);
    return {
      verified: true,
      platform: 'codeforces',
      username: data.username,
      summary: {
        rating: data.rating,
        rank: data.rank,
        totalSolved: data.totalSolved,
      },
    };
  }
  throw new ApiError(400, 'Unsupported platform. Choose leetcode or codeforces.');
}

export async function syncPlatformsForUser(
  userId,
  { platform = 'all', force = false } = {}
) {
  const profile = await getOrCreateProfile(userId);
  const now = new Date();
  const results = { leetcodeError: null, codeforcesError: null };

  const shouldSyncLC =
    (platform === 'all' || platform === 'leetcode') &&
    Boolean(profile.leetcodeUsername) &&
    (force || !profile.leetcodeData || !isCacheFresh(profile.leetcodeLastSyncedAt));

  const shouldSyncCF =
    (platform === 'all' || platform === 'codeforces') &&
    Boolean(profile.codeforcesHandle) &&
    (force || !profile.codeforcesData || !isCacheFresh(profile.codeforcesLastSyncedAt));

  if (shouldSyncLC) {
    try {
      const lcData = await fetchLiveLeetCodeProfile(profile.leetcodeUsername);
      profile.leetcodeUsername = lcData.username;
      profile.leetcodeData = lcData;
      profile.leetcodeStatus = 'connected';
      profile.leetcodeError = '';
      profile.leetcodeLastSyncedAt = now;
      profile.lastSyncedAt = now;
    } catch (err) {
      profile.leetcodeStatus = 'error';
      profile.leetcodeError = err.message || 'Failed to sync LeetCode profile.';
      results.leetcodeError = profile.leetcodeError;
    }
  }

  if (shouldSyncCF) {
    try {
      const cfData = await fetchLiveCodeforcesProfile(profile.codeforcesHandle);
      profile.codeforcesHandle = cfData.username;
      profile.codeforcesData = cfData;
      profile.codeforcesStatus = 'connected';
      profile.codeforcesError = '';
      profile.codeforcesLastSyncedAt = now;
      profile.lastSyncedAt = now;
    } catch (err) {
      profile.codeforcesStatus = 'error';
      profile.codeforcesError = err.message || 'Failed to sync Codeforces profile.';
      results.codeforcesError = profile.codeforcesError;
    }
  }

  profile.insightsCache = null; // Invalidate stale insights cache on fresh sync
  await profile.save();
  return { profile, results };
}

export async function connectPlatformsForUser(
  userId,
  { leetcodeUsername, codeforcesHandle }
) {
  const profile = await getOrCreateProfile(userId);
  const hasLC = typeof leetcodeUsername === 'string' && leetcodeUsername.trim().length > 0;
  const hasCF = typeof codeforcesHandle === 'string' && codeforcesHandle.trim().length > 0;

  if (!hasLC && !hasCF) {
    throw new ApiError(400, 'Provide at least one LeetCode username or Codeforces handle.');
  }

  const now = new Date();

  if (hasLC) {
    const cleanLC = leetcodeUsername.trim();
    const lcData = await fetchLiveLeetCodeProfile(cleanLC);
    profile.leetcodeUsername = lcData.username;
    profile.leetcodeData = lcData;
    profile.leetcodeStatus = 'connected';
    profile.leetcodeError = '';
    profile.leetcodeLastSyncedAt = now;
    profile.lastSyncedAt = now;
  }

  if (hasCF) {
    const cleanCF = codeforcesHandle.trim();
    const cfData = await fetchLiveCodeforcesProfile(cleanCF);
    profile.codeforcesHandle = cfData.username;
    profile.codeforcesData = cfData;
    profile.codeforcesStatus = 'connected';
    profile.codeforcesError = '';
    profile.codeforcesLastSyncedAt = now;
    profile.lastSyncedAt = now;
  }

  profile.insightsCache = null;
  await profile.save();
  return profile;
}

export async function disconnectPlatformForUser(userId, platform) {
  const profile = await getOrCreateProfile(userId);

  if (platform === 'leetcode' || platform === 'all') {
    profile.leetcodeUsername = '';
    profile.leetcodeStatus = 'disconnected';
    profile.leetcodeError = '';
    profile.leetcodeLastSyncedAt = null;
    profile.leetcodeData = null;
  }
  if (platform === 'codeforces' || platform === 'all') {
    profile.codeforcesHandle = '';
    profile.codeforcesStatus = 'disconnected';
    profile.codeforcesError = '';
    profile.codeforcesLastSyncedAt = null;
    profile.codeforcesData = null;
  }

  if (platform !== 'leetcode' && platform !== 'codeforces' && platform !== 'all') {
    throw new ApiError(400, 'Platform must be leetcode, codeforces, or all.');
  }

  profile.insightsCache = null;
  if (!profile.leetcodeUsername && !profile.codeforcesHandle) {
    profile.lastSyncedAt = null;
  }
  await profile.save();
  return profile;
}

function filterRangeStartDate(range) {
  const now = Date.now();
  if (range === '7d') return now - 7 * DAY_MS;
  if (range === '30d') return now - 30 * DAY_MS;
  if (range === '90d') return now - 90 * DAY_MS;
  return 0; // all time
}

function buildHeatmapDays(lcCal = {}, cfCal = {}, daysCount = 168) {
  const list = [];
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);

  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const dt = new Date(todayUtc.getTime() - i * DAY_MS);
    const key = dt.toISOString().slice(0, 10);
    const leetcode = Number(lcCal[key] || 0);
    const codeforces = Number(cfCal[key] || 0);
    list.push({
      date: key,
      leetcode,
      codeforces,
      total: leetcode + codeforces,
    });
  }
  return list;
}

function buildPeriodActivitySeries(lcCal = {}, cfCal = {}, range = '30d') {
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);

  if (range === '7d') {
    const series = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dt = new Date(todayUtc.getTime() - i * DAY_MS);
      const key = dt.toISOString().slice(0, 10);
      series.push({
        label: dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        leetcode: Number(lcCal[key] || 0),
        codeforces: Number(cfCal[key] || 0),
      });
    }
    return series;
  }

  if (range === '30d' || range === '90d') {
    const totalWeeks = range === '30d' ? 5 : 13;
    const series = [];
    for (let w = totalWeeks - 1; w >= 0; w -= 1) {
      let lcSum = 0;
      let cfSum = 0;
      const weekEndMs = todayUtc.getTime() - w * 7 * DAY_MS;
      for (let d = 6; d >= 0; d -= 1) {
        const key = new Date(weekEndMs - d * DAY_MS).toISOString().slice(0, 10);
        lcSum += Number(lcCal[key] || 0);
        cfSum += Number(cfCal[key] || 0);
      }
      const weekLabel = new Date(weekEndMs).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      series.push({ label: weekLabel, leetcode: lcSum, codeforces: cfSum });
    }
    return series;
  }

  // 'all' -> last 8 UTC months
  const months = [];
  for (let m = 7; m >= 0; m -= 1) {
    const d = new Date(Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth() - m, 1));
    const ym = d.toISOString().slice(0, 7);
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
    let lcSum = 0;
    let cfSum = 0;
    for (const [k, v] of Object.entries(lcCal)) {
      if (k.startsWith(ym)) lcSum += Number(v || 0);
    }
    for (const [k, v] of Object.entries(cfCal)) {
      if (k.startsWith(ym)) cfSum += Number(v || 0);
    }
    months.push({ label, leetcode: lcSum, codeforces: cfSum });
  }
  return months;
}

export async function getPlatformDetail(userId, platform) {
  const { profile } = await syncPlatformsForUser(userId, { platform, force: false });

  if (platform === 'leetcode') {
    return {
      platform: 'leetcode',
      connected: Boolean(profile.leetcodeUsername),
      status: profile.leetcodeStatus,
      username: profile.leetcodeUsername,
      error: profile.leetcodeError || null,
      lastSyncedAt: profile.leetcodeLastSyncedAt,
      data: profile.leetcodeData,
    };
  }

  return {
    platform: 'codeforces',
    connected: Boolean(profile.codeforcesHandle),
    status: profile.codeforcesStatus,
    username: profile.codeforcesHandle,
    error: profile.codeforcesError || null,
    lastSyncedAt: profile.codeforcesLastSyncedAt,
    data: profile.codeforcesData,
  };
}

export async function getOverviewForUser(userId, range = '30d') {
  const validRange = ['7d', '30d', '90d', 'all'].includes(range) ? range : '30d';
  const { profile } = await syncPlatformsForUser(userId, { platform: 'all', force: false });

  const lc = profile.leetcodeData;
  const cf = profile.codeforcesData;
  const lcConnected = Boolean(profile.leetcodeUsername);
  const cfConnected = Boolean(profile.codeforcesHandle);

  // Deduplicate solved problem titles where both platforms expose titles
  const lcTitleMap = new Map();
  for (const title of lc?.solvedTitles || []) {
    const key = normalizeTitleKey(title);
    if (key.length >= 4) lcTitleMap.set(key, title);
  }
  const duplicateMatches = [];
  for (const title of cf?.solvedTitles || []) {
    const key = normalizeTitleKey(title);
    if (key && lcTitleMap.has(key)) {
      duplicateMatches.push(lcTitleMap.get(key));
    }
  }
  const uniqueDuplicateTitles = [...new Set(duplicateMatches)];

  const rawCombinedSolved =
    (lcConnected && lc ? Number(lc.totalSolved || 0) : 0) +
    (cfConnected && cf ? Number(cf.totalSolved || 0) : 0);
  const combinedTotalSolved = Math.max(0, rawCombinedSolved - uniqueDuplicateTitles.length);

  const totalContests =
    (lcConnected && lc ? Number(lc.contestsAttended || 0) : 0) +
    (cfConnected && cf ? Number(cf.totalContests || 0) : 0);

  const lcCal = lc?.activityCalendar || {};
  const cfCal = cf?.activityCalendar || {};

  const heatmapDaysCount = validRange === '7d' ? 28 : validRange === '30d' ? 56 : validRange === '90d' ? 112 : 168;
  const heatmap = buildHeatmapDays(lcCal, cfCal, heatmapDaysCount);
  const activitySeries = buildPeriodActivitySeries(lcCal, cfCal, validRange);

  const rangeStartMs = filterRangeStartDate(validRange);
  const submissionsInRange = (list = []) =>
    rangeStartMs === 0
      ? list
      : list.filter((s) => s.submittedAt && new Date(s.submittedAt).getTime() >= rangeStartMs);

  const recentActivity = [
    ...submissionsInRange(lc?.recentSubmissions || []),
    ...submissionsInRange(cf?.recentSubmissions || []),
  ]
    .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0))
    .slice(0, 20);

  const periodSubmissionTotals = heatmap.reduce(
    (acc, day) => {
      acc.leetcode += day.leetcode;
      acc.codeforces += day.codeforces;
      acc.total += day.total;
      if (day.total > 0) acc.activeDays += 1;
      return acc;
    },
    { leetcode: 0, codeforces: 0, total: 0, activeDays: 0 }
  );

  const platformComparison = [
    {
      platform: 'LeetCode',
      solved: lcConnected && lc ? lc.totalSolved : 0,
      contests: lcConnected && lc ? lc.contestsAttended : 0,
      submissions: lcConnected && lc ? (lc.totalSubmissions || 0) : 0,
      easy: lcConnected && lc ? lc.easySolved : 0,
      medium: lcConnected && lc ? lc.mediumSolved : 0,
      hard: lcConnected && lc ? lc.hardSolved : 0,
    },
    {
      platform: 'Codeforces',
      solved: cfConnected && cf ? cf.totalSolved : 0,
      contests: cfConnected && cf ? cf.totalContests : 0,
      submissions: cfConnected && cf ? (cf.totalSubmissions || 0) : 0,
      easy: cfConnected && cf ? (cf.difficultyBreakdown?.easy || 0) : 0,
      medium: cfConnected && cf ? (cf.difficultyBreakdown?.medium || 0) : 0,
      hard: cfConnected && cf ? (cf.difficultyBreakdown?.hard || 0) : 0,
    },
  ];

  return {
    range: validRange,
    connections: {
      leetcode: {
        connected: lcConnected,
        status: profile.leetcodeStatus,
        username: profile.leetcodeUsername,
        error: profile.leetcodeError || null,
        lastSyncedAt: profile.leetcodeLastSyncedAt,
      },
      codeforces: {
        connected: cfConnected,
        status: profile.codeforcesStatus,
        handle: profile.codeforcesHandle,
        error: profile.codeforcesError || null,
        lastSyncedAt: profile.codeforcesLastSyncedAt,
      },
      lastSyncedAt: profile.lastSyncedAt,
    },
    summary: {
      combinedTotalSolved,
      duplicateCountDetected: uniqueDuplicateTitles.length,
      duplicateTitles: uniqueDuplicateTitles,
      deduplicationNote:
        'Combined total deduplicates exact normalized problem titles across recent synced submissions.',
      leetcodeSolved: lcConnected && lc ? lc.totalSolved : null,
      codeforcesSolved: cfConnected && cf ? cf.totalSolved : null,
      totalContests,
      leetcodeRating: lcConnected && lc ? lc.contestRating : null,
      codeforcesRating: cfConnected && cf ? cf.rating : null,
      codeforcesMaxRating: cfConnected && cf ? cf.maxRating : null,
      codeforcesRank: cfConnected && cf ? cf.rank : null,
      periodSubmissions: periodSubmissionTotals.total,
      activeDaysInWindow: periodSubmissionTotals.activeDays,
    },
    platformComparison,
    activitySeries,
    heatmap,
    recentActivity,
    leetcodeData: lcConnected ? lc : null,
    codeforcesData: cfConnected ? cf : null,
  };
}

export async function getContestsHistoryForUser(userId, platformFilter = 'all') {
  const { profile } = await syncPlatformsForUser(userId, { platform: 'all', force: false });

  const lcHistory = profile.leetcodeUsername && profile.leetcodeData?.contestHistory
    ? profile.leetcodeData.contestHistory
    : [];
  const cfHistory = profile.codeforcesHandle && profile.codeforcesData?.contestHistory
    ? profile.codeforcesData.contestHistory
    : [];

  let combined = [];
  if (platformFilter === 'leetcode') combined = [...lcHistory];
  else if (platformFilter === 'codeforces') combined = [...cfHistory];
  else combined = [...lcHistory, ...cfHistory];

  combined.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const toSeries = (rows) =>
    [...rows]
      .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
      .map((item) => ({
        dateLabel: item.date
          ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
          : '',
        contestName: item.contestName,
        rating: item.ratingAfter,
        ratingChange: item.ratingChange,
        rank: item.rank,
      }));

  return {
    connections: {
      leetcodeUsername: profile.leetcodeUsername,
      codeforcesHandle: profile.codeforcesHandle,
      lastSyncedAt: profile.lastSyncedAt,
    },
    totals: {
      totalContests: combined.length,
      leetcodeContests: lcHistory.length,
      codeforcesContests: cfHistory.length,
    },
    contests: combined,
    ratingSeries: {
      leetcode: toSeries(lcHistory),
      codeforces: toSeries(cfHistory),
    },
  };
}

function buildAlgorithmicInsights(lc, cf) {
  const topicAggregate = new Map();
  for (const t of lc?.topicTags || []) {
    topicAggregate.set(t.tag, (topicAggregate.get(t.tag) || 0) + Number(t.count || 0));
  }
  for (const t of cf?.topicTags || []) {
    topicAggregate.set(t.tag, (topicAggregate.get(t.tag) || 0) + Number(t.count || 0));
  }

  const sortedTopics = Array.from(topicAggregate.entries())
    .map(([topic, solvedCount]) => ({ topic, solvedCount }))
    .sort((a, b) => b.solvedCount - a.solvedCount);

  const mostPracticedTopics = sortedTopics.slice(0, 6);
  const weakAreas =
    sortedTopics.length > 4
      ? [...sortedTopics].reverse().slice(0, 5)
      : [];

  const totalEasy = (lc?.easySolved || 0) + (cf?.difficultyBreakdown?.easy || 0);
  const totalMedium = (lc?.mediumSolved || 0) + (cf?.difficultyBreakdown?.medium || 0);
  const totalHard = (lc?.hardSolved || 0) + (cf?.difficultyBreakdown?.hard || 0);
  const totalClassified = totalEasy + totalMedium + totalHard;

  const struggleAreas = [];
  if (totalClassified > 0) {
    const hardRatio = totalHard / totalClassified;
    const medRatio = totalMedium / totalClassified;
    if (hardRatio < 0.12) {
      struggleAreas.push(
        `Hard-tier problems make up ${Math.round(hardRatio * 100)}% (${totalHard}/${totalClassified}) of classified solves.`
      );
    }
    if (medRatio < 0.35 && totalEasy > totalMedium) {
      struggleAreas.push(
        `Easy solves (${totalEasy}) exceed Medium solves (${totalMedium}); shifting toward Medium problems will strengthen interview readiness.`
      );
    }
  }
  if (weakAreas.length > 0) {
    struggleAreas.push(
      `Lower volume detected across: ${weakAreas.slice(0, 3).map((w) => w.topic).join(', ')}.`
    );
  }

  // Coding consistency over last 30 days vs previous 30 days
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  let last30Subs = 0;
  let last30ActiveDays = 0;
  let prev30Subs = 0;

  for (let i = 0; i < 60; i += 1) {
    const key = new Date(todayUtc.getTime() - i * DAY_MS).toISOString().slice(0, 10);
    const dayTotal =
      Number(lc?.activityCalendar?.[key] || 0) + Number(cf?.activityCalendar?.[key] || 0);
    if (i < 30) {
      last30Subs += dayTotal;
      if (dayTotal > 0) last30ActiveDays += 1;
    } else {
      prev30Subs += dayTotal;
    }
  }

  const volumeDeltaPct =
    prev30Subs > 0 ? Math.round(((last30Subs - prev30Subs) / prev30Subs) * 100) : null;

  // Contest rating deltas (last 5 vs prior)
  const computeRatingTrend = (rows = [], name) => {
    if (!rows.length) return null;
    const recentFive = rows.slice(0, 5);
    const netChangeRecent5 = recentFive.reduce(
      (sum, item) => sum + (Number(item.ratingChange) || 0),
      0
    );
    return {
      platform: name,
      contestsTracked: rows.length,
      latestRating: rows[0]?.ratingAfter ?? null,
      netChangeRecent5,
    };
  };

  return {
    mostPracticedTopics,
    weakAreas,
    struggleAreas,
    difficultySummary: {
      easy: totalEasy,
      medium: totalMedium,
      hard: totalHard,
      totalClassified,
    },
    consistency: {
      activeDaysLast30: last30ActiveDays,
      submissionsLast30: last30Subs,
      submissionsPrevious30: prev30Subs,
      volumeDeltaPercent: volumeDeltaPct,
    },
    contestTrends: {
      leetcode: computeRatingTrend(lc?.contestHistory, 'LeetCode'),
      codeforces: computeRatingTrend(cf?.contestHistory, 'Codeforces'),
    },
  };
}

export async function getInsightsForUser(userId, { refreshAI = false } = {}) {
  const { profile } = await syncPlatformsForUser(userId, { platform: 'all', force: false });

  const lc = profile.leetcodeUsername ? profile.leetcodeData : null;
  const cf = profile.codeforcesHandle ? profile.codeforcesData : null;

  if (!lc && !cf) {
    return {
      connected: false,
      algorithmicSummary: null,
      aiRecommendations: null,
      aiGenerated: false,
      aiError: null,
    };
  }

  const algorithmicSummary = buildAlgorithmicInsights(lc, cf);

  if (!refreshAI && profile.insightsCache?.aiGenerated) {
    return {
      connected: true,
      algorithmicSummary,
      aiRecommendations: profile.insightsCache.aiRecommendations,
      aiSummary: profile.insightsCache.aiSummary,
      aiGenerated: true,
      aiGeneratedAt: profile.insightsCache.generatedAt,
      aiError: null,
    };
  }

  if (!refreshAI) {
    return {
      connected: true,
      algorithmicSummary,
      aiRecommendations: profile.insightsCache?.aiRecommendations || null,
      aiSummary: profile.insightsCache?.aiSummary || null,
      aiGenerated: Boolean(profile.insightsCache?.aiGenerated),
      aiGeneratedAt: profile.insightsCache?.generatedAt || null,
      aiError: null,
    };
  }

  try {
    const aiResult = await generatePlatformInsightsWithAI({
      leetcodeSummary: lc
        ? {
            username: lc.username,
            totalSolved: lc.totalSolved,
            easySolved: lc.easySolved,
            mediumSolved: lc.mediumSolved,
            hardSolved: lc.hardSolved,
            contestRating: lc.contestRating,
            contestsAttended: lc.contestsAttended,
            acceptanceRate: lc.acceptanceRate,
          }
        : null,
      codeforcesSummary: cf
        ? {
            handle: cf.username,
            rating: cf.rating,
            maxRating: cf.maxRating,
            rank: cf.rank,
            totalContests: cf.totalContests,
            totalSolved: cf.totalSolved,
            difficultyBreakdown: cf.difficultyBreakdown,
          }
        : null,
      algorithmicSummary,
    });

    profile.insightsCache = {
      generatedAt: new Date(),
      aiGenerated: true,
      aiSummary: aiResult.summary,
      aiRecommendations: aiResult.recommendations,
    };
    await profile.save();

    return {
      connected: true,
      algorithmicSummary,
      aiRecommendations: aiResult.recommendations,
      aiSummary: aiResult.summary,
      aiGenerated: true,
      aiGeneratedAt: profile.insightsCache.generatedAt,
      aiError: null,
    };
  } catch (err) {
    return {
      connected: true,
      algorithmicSummary,
      aiRecommendations: null,
      aiSummary: null,
      aiGenerated: false,
      aiGeneratedAt: null,
      aiError: err.message || 'AI coaching insights unavailable right now.',
    };
  }
}
