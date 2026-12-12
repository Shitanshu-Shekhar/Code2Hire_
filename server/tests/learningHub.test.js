import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedReferenceData } from '../src/seed/seedDatabase.js';
import User from '../src/models/User.js';
import UserProgress from '../src/models/UserProgress.js';
import Bookmark from '../src/models/Bookmark.js';
import CodingActivity from '../src/models/CodingActivity.js';
import { LearningProgress } from '../src/models/LearningProgress.js';

let mongod;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await seedReferenceData();
});

after(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    UserProgress.deleteMany({}),
    Bookmark.deleteMany({}),
    CodingActivity.deleteMany({}),
    LearningProgress.deleteMany({}),
  ]);
});

async function registerStudent(email) {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Learning Student',
    email,
    password: 'Password123!',
  });
  return res.body.data.token;
}

test('Placement Learning Hub starts with zero fake progress and exposes all required external links', async () => {
  const token = await registerStudent('learner1@example.com');

  const res = await request(app)
    .get('/api/learning')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(res.status, 200);
  const data = res.body.data;

  // Verify clean zero progress for new user
  assert.equal(data.statistics.solvedSheetCount, 0);
  assert.equal(data.statistics.revisionSheetCount, 0);
  assert.equal(data.statistics.coursesCompleted, 0);
  assert.equal(data.statistics.coursesInProgress, 0);
  assert.equal(data.continueLearning, null);

  // Verify all required external URLs are present verbatim
  const allUrls = [
    ...data.externalRepositories.map((r) => r.url),
    ...data.resources.javaDsa.map((r) => r.url),
    ...data.resources.cppDsa.map((r) => r.url),
    ...data.resources.systemDesign.map((r) => r.url),
    ...data.resources.coreCs.map((r) => r.url),
  ];

  const requiredUrls = [
    'https://github.com/nishant-Tiwari24/company-wise-dsa',
    'https://hynts.in/preparation/company-wise-dsa-sheet/',
    'https://github.com/liquidslr/leetcode-company-wise-problems',
    'https://youtube.com/playlist?list=PLqM7alHXFySGwOTADxwHrgH8m_XpgrB-k',
    'https://youtube.com/playlist?list=PLDzeHZWIZsTqNW1gvXXAicBgku9uPZeOC',
    'https://youtube.com/playlist?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA',
    'https://youtube.com/playlist?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz',
    'https://youtube.com/playlist?list=PLQEaRBV9gAFvzp6XhcNFpk1WdOcyVo9qT',
    'https://youtube.com/playlist?list=PLinedj3B30sBlBWRox2V2tg9QJ2zr4M3o',
    'https://youtu.be/3obEP8eLsCw',
    'https://youtu.be/skvCwFPZ7zM',
    'https://youtube.com/playlist?list=PLbtI3_MArDOk_A-GnYHPOiHSxlK2Vd3Zn',
    'https://youtube.com/playlist?list=PLDzeHZWIZsTpukecmA2p5rhHM14bl2dHU',
  ];

  for (const url of requiredUrls) {
    assert.ok(allUrls.includes(url), `Missing curated external URL: ${url}`);
  }
});

test('Placement Learning Hub tracks question solved/revision/unsolved, course modules, bookmarks & isolation', async () => {
  const tokenA = await registerStudent('learner_a@example.com');
  const tokenB = await registerStudent('learner_b@example.com');

  // Filter sheet to Amazon problems
  const filteredRes = await request(app)
    .get('/api/learning?company=Amazon&difficulty=Easy')
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(filteredRes.status, 200);
  assert.ok(filteredRes.body.data.sheetQuestions.length > 0);
  const firstQId = filteredRes.body.data.sheetQuestions[0]._id;

  // Mark solved -> persists & updates solved count
  const solvedRes = await request(app)
    .patch(`/api/learning/questions/${firstQId}`)
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ status: 'solved' });
  assert.equal(solvedRes.status, 200);
  assert.equal(solvedRes.body.data.status, 'solved');

  // Toggle question bookmark
  const bmQRes = await request(app)
    .post(`/api/learning/questions/${firstQId}/bookmark`)
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(bmQRes.status, 200);
  assert.equal(bmQRes.body.data.isBookmarked, true);

  // Switch same question to revision
  const revRes = await request(app)
    .patch(`/api/learning/questions/${firstQId}`)
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ status: 'revision' });
  assert.equal(revRes.status, 200);
  assert.equal(revRes.body.data.status, 'revision');

  // Update course module progress & bookmark a course
  const coursePatch = await request(app)
    .patch('/api/learning/courses/java-dsa-raghav')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ completedModules: ['Time Complexity & Java Foundations'] });
  assert.equal(coursePatch.status, 200);
  assert.equal(coursePatch.body.data.status, 'in_progress');

  const courseComplete = await request(app)
    .patch('/api/learning/courses/cs-operating-systems')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ markComplete: true });
  assert.equal(courseComplete.status, 200);
  assert.equal(courseComplete.body.data.status, 'completed');

  const courseBm = await request(app)
    .post('/api/learning/courses/sysdesign-lld/bookmark')
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(courseBm.status, 200);
  assert.equal(courseBm.body.data.isBookmarked, true);

  // Confirm Student A overview reflects persisted counts and Continue Learning
  const afterA = await request(app)
    .get('/api/learning')
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(afterA.body.data.statistics.revisionSheetCount, 1);
  assert.equal(afterA.body.data.statistics.coursesInProgress, 1);
  assert.equal(afterA.body.data.statistics.coursesCompleted, 1);
  assert.equal(afterA.body.data.statistics.bookmarkedQuestionsCount, 1);
  assert.equal(afterA.body.data.statistics.bookmarkedResourcesCount, 1);
  assert.equal(afterA.body.data.continueLearning.itemId, 'cs-operating-systems');

  // Student B remains strictly isolated at 0
  const afterB = await request(app)
    .get('/api/learning')
    .set('Authorization', `Bearer ${tokenB}`);
  assert.equal(afterB.body.data.statistics.revisionSheetCount, 0);
  assert.equal(afterB.body.data.statistics.coursesCompleted, 0);
  assert.equal(afterB.body.data.statistics.bookmarkedResourcesCount, 0);
  assert.equal(afterB.body.data.continueLearning, null);

  // Unauthenticated access rejected
  const unauthRes = await request(app).get('/api/learning');
  assert.equal(unauthRes.status, 401);
});
