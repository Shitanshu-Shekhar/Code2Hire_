import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import User from '../src/models/User.js';
import { PlatformProfile } from '../src/models/PlatformProfile.js';
import { ApiError } from '../src/utils/ApiError.js';
import { setPlatformFetchersForTesting } from '../src/services/platformService.js';
import { setAiJsonGeneratorForTesting } from '../src/services/aiService.js';

let mongod;

function buildMockLeetCodeData(username = 'valid_lc_user') {
  const todayKey = new Date().toISOString().slice(0, 10);
  const yesterdayKey = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return {
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    avatar: null,
    globalRanking: 14500,
    reputation: 120,
    totalSolved: 150,
    easySolved: 60,
    mediumSolved: 72,
    hardSolved: 18,
    totalSubmissions: 310,
    acceptedSubmissions: 195,
    acceptanceRate: 62.9,
    contestRating: 1785,
    contestsAttended: 12,
    contestGlobalRanking: 22100,
    topPercentage: 8.4,
    streak: 5,
    totalActiveDays: 42,
    contestHistory: [
      {
        contestId: 'Weekly Contest 410-1721000000',
        contestName: 'Weekly Contest 410',
        platform: 'LeetCode',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        rank: 1420,
        ratingBefore: 1740,
        ratingAfter: 1785,
        ratingChange: 45,
        problemsSolved: 3,
        totalProblems: 4,
        url: 'https://leetcode.com/contest/',
      },
    ],
    topicTags: [
      { tag: 'Array', count: 55 },
      { tag: 'Dynamic Programming', count: 20 },
      { tag: 'Hash Table', count: 32 },
    ],
    recentSubmissions: [
      {
        id: 'lc-1',
        title: 'Two Sum',
        titleSlug: 'two-sum',
        platform: 'LeetCode',
        difficulty: null,
        submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        url: 'https://leetcode.com/problems/two-sum/',
      },
    ],
    solvedTitles: ['Two Sum', 'LRU Cache'],
    activityCalendar: {
      [todayKey]: 4,
      [yesterdayKey]: 2,
    },
    dataNotes: [],
  };
}

function buildMockCodeforcesData(handle = 'valid_cf_handle') {
  const todayKey = new Date().toISOString().slice(0, 10);

  return {
    username: handle,
    profileUrl: `https://codeforces.com/profile/${handle}`,
    avatar: null,
    rating: 1480,
    maxRating: 1515,
    rank: 'specialist',
    maxRank: 'specialist',
    organization: 'Wissen Campus Prep',
    country: 'India',
    totalContests: 8,
    totalSolved: 85,
    totalSubmissions: 190,
    acceptedSubmissions: 104,
    acceptanceRate: 54.7,
    difficultyBreakdown: {
      easy: 35,
      medium: 34,
      hard: 16,
      unrated: 0,
    },
    ratingBuckets: {
      '800-1000': 25,
      '1100-1300': 30,
      '1400-1600': 22,
      '1700-1900': 8,
      '2000+': 0,
      Unrated: 0,
    },
    topicTags: [
      { tag: 'implementation', count: 40 },
      { tag: 'greedy', count: 28 },
      { tag: 'graphs', count: 14 },
    ],
    contestHistory: [
      {
        contestId: '1985',
        contestName: 'Codeforces Round 952 (Div. 4)',
        platform: 'Codeforces',
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        rank: 910,
        ratingBefore: 1425,
        ratingAfter: 1480,
        ratingChange: 55,
        problemsSolved: 5,
        totalProblems: null,
        url: 'https://codeforces.com/contest/1985',
      },
    ],
    recentSubmissions: [
      {
        id: 'cf-101',
        title: '1985A. Two Sum',
        rawTitle: 'Two Sum',
        platform: 'Codeforces',
        problemRating: 1200,
        tags: ['implementation'],
        language: 'GNU C++20',
        submittedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        url: 'https://codeforces.com/problemset/problem/1985/A',
      },
    ],
    solvedTitles: ['Two Sum', 'Creating Words'],
    activityCalendar: {
      [todayKey]: 3,
    },
    dataNotes: ['Solved count computed from available public Codeforces submissions.'],
  };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
});

after(async () => {
  setPlatformFetchersForTesting(null);
  setAiJsonGeneratorForTesting(null);
  await disconnectDB();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  setPlatformFetchersForTesting(null);
  setAiJsonGeneratorForTesting(null);
  await Promise.all([User.deleteMany({}), PlatformProfile.deleteMany({})]);
});

async function registerStudent(email) {
  const res = await request(app).post('/api/auth/register').send({
    name: 'CP Student',
    email,
    password: 'Password123!',
  });
  return res.body.data.token;
}

test('Competitive Programming Hub: verify, connect, overview deduplication, contests & persistence', async () => {
  const token = await registerStudent('cp_student_1@example.com');

  setPlatformFetchersForTesting({
    fetchLeetCode: async (username) => {
      if (username === 'does_not_exist') {
        throw new ApiError(404, `LeetCode user "${username}" was not found.`);
      }
      return buildMockLeetCodeData(username);
    },
    fetchCodeforces: async (handle) => {
      if (handle === 'bad_cf') {
        throw new ApiError(404, `Codeforces handle "${handle}" was not found.`);
      }
      return buildMockCodeforcesData(handle);
    },
  });

  // 1. Verify valid LeetCode username
  const verifyRes = await request(app)
    .post('/api/platforms/verify')
    .set('Authorization', `Bearer ${token}`)
    .send({ platform: 'leetcode', username: 'neal_wu' });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.body.data.verified, true);
  assert.equal(verifyRes.body.data.summary.totalSolved, 150);

  // 2. Reject nonexistent LeetCode username
  const invalidVerify = await request(app)
    .post('/api/platforms/verify')
    .set('Authorization', `Bearer ${token}`)
    .send({ platform: 'leetcode', username: 'does_not_exist' });
  assert.equal(invalidVerify.status, 404);

  // 3. Reject malformed handle input
  const malformedRes = await request(app)
    .post('/api/platforms/verify')
    .set('Authorization', `Bearer ${token}`)
    .send({ platform: 'codeforces', username: 'bad handle!' });
  assert.equal(malformedRes.status, 400);

  // 4. Connect both LeetCode and Codeforces
  const connectRes = await request(app)
    .post('/api/platforms/connect')
    .set('Authorization', `Bearer ${token}`)
    .send({ leetcodeUsername: 'neal_wu', codeforcesHandle: 'tourist' });
  assert.equal(connectRes.status, 200);

  const ov = connectRes.body.data;
  assert.equal(ov.connections.leetcode.connected, true);
  assert.equal(ov.connections.codeforces.connected, true);
  assert.equal(ov.summary.duplicateCountDetected, 1); // "Two Sum" overlaps
  assert.equal(ov.summary.combinedTotalSolved, 150 + 85 - 1);
  assert.equal(ov.summary.leetcodeRating, 1785);
  assert.equal(ov.summary.codeforcesRating, 1480);

  // 5. Dedicated platform GET endpoints + timeframe filter on overview
  const lcDetail = await request(app)
    .get('/api/platforms/leetcode')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(lcDetail.status, 200);
  assert.equal(lcDetail.body.data.data.acceptanceRate, 62.9);

  const cfDetail = await request(app)
    .get('/api/platforms/codeforces')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(cfDetail.status, 200);
  assert.equal(cfDetail.body.data.data.maxRating, 1515);

  const overview7d = await request(app)
    .get('/api/platforms/overview?range=7d')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(overview7d.status, 200);
  assert.equal(overview7d.body.data.range, '7d');
  assert.equal(overview7d.body.data.activitySeries.length, 7);

  // 6. Contest history filtering across both platforms
  const contestsAll = await request(app)
    .get('/api/platforms/contests')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(contestsAll.status, 200);
  assert.equal(contestsAll.body.data.totals.totalContests, 2);
  assert.equal(contestsAll.body.data.ratingSeries.leetcode.length, 1);
  assert.equal(contestsAll.body.data.ratingSeries.codeforces.length, 1);

  const contestsCF = await request(app)
    .get('/api/platforms/contests?platform=codeforces')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(contestsCF.status, 200);
  assert.equal(contestsCF.body.data.contests.length, 1);
  assert.equal(contestsCF.body.data.contests[0].platform, 'Codeforces');
});

test('CP Hub: partial API failure, manual sync refresh, AI insights & per-user isolation', async () => {
  const tokenA = await registerStudent('cp_user_a@example.com');
  const tokenB = await registerStudent('cp_user_b@example.com');

  let failLeetCode = false;
  let cfVersion = 1;

  setPlatformFetchersForTesting({
    fetchLeetCode: async (u) => {
      if (failLeetCode) {
        throw new ApiError(502, 'Simulated LeetCode upstream error');
      }
      return buildMockLeetCodeData(u);
    },
    fetchCodeforces: async (h) => {
      const base = buildMockCodeforcesData(h);
      base.rating = cfVersion === 1 ? 1480 : 1530;
      return base;
    },
  });

  // Connect for User A
  const connectA = await request(app)
    .post('/api/platforms/connect')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ leetcodeUsername: 'user_a_lc', codeforcesHandle: 'user_a_cf' });
  assert.equal(connectA.status, 200);

  // User B should see empty connections (strict user isolation)
  const overviewB = await request(app)
    .get('/api/platforms/overview')
    .set('Authorization', `Bearer ${tokenB}`);
  assert.equal(overviewB.status, 200);
  assert.equal(overviewB.body.data.connections.leetcode.connected, false);
  assert.equal(overviewB.body.data.connections.codeforces.connected, false);

  // Manual sync refresh when Codeforces rating updates & LeetCode transiently fails
  cfVersion = 2;
  failLeetCode = true;
  const syncRes = await request(app)
    .post('/api/platforms/sync')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ platform: 'all' });
  assert.equal(syncRes.status, 200);
  assert.equal(syncRes.body.data.connections.codeforces.status, 'connected');
  assert.equal(syncRes.body.data.connections.leetcode.status, 'error');
  assert.equal(syncRes.body.data.summary.codeforcesRating, 1530);
  assert.match(syncRes.body.data.syncResults.leetcodeError, /Simulated LeetCode upstream error/);

  // Performance insights + Gemini AI recommendation mocking
  failLeetCode = false;
  await request(app)
    .post('/api/platforms/sync')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ platform: 'leetcode' });

  setAiJsonGeneratorForTesting(async () => ({
    summary: 'Consistent volume on medium LeetCode problems with positive Codeforces momentum.',
    recommendations: [
      {
        title: 'Push Hard Graph & DP Volume',
        focusArea: 'Dynamic Programming',
        rationale: 'Hard problems currently account for 18 of 150 LeetCode solves.',
        actionPlan: 'Solve 3 1600+ Codeforces or Hard LeetCode problems this week.',
        priority: 'High',
      },
    ],
  }));

  const insightsRes = await request(app)
    .post('/api/platforms/insights')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ refreshAI: true });
  assert.equal(insightsRes.status, 200);
  assert.equal(insightsRes.body.data.aiGenerated, true);
  assert.equal(insightsRes.body.data.aiRecommendations.length, 1);

  // Disconnect LeetCode for User A
  const discRes = await request(app)
    .delete('/api/platforms/disconnect/leetcode')
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(discRes.status, 200);
  assert.equal(discRes.body.data.connections.leetcode.connected, false);
  assert.equal(discRes.body.data.connections.codeforces.connected, true);

  // Unauthenticated access rejected
  const unauthRes = await request(app).get('/api/platforms/overview');
  assert.equal(unauthRes.status, 401);
});
