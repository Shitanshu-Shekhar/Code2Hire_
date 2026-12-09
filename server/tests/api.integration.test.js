import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedReferenceData } from '../src/seed/seedDatabase.js';
import { DSA_QUESTIONS_SEED } from '../src/seed/dsaQuestions.js';
import { setAiJsonGeneratorForTesting } from '../src/services/aiService.js';
import env from '../src/config/env.js';
import User from '../src/models/User.js';
import UserProgress from '../src/models/UserProgress.js';
import CompanyProgress from '../src/models/CompanyProgress.js';
import ResumeAnalysis from '../src/models/ResumeAnalysis.js';
import InterviewSession from '../src/models/InterviewSession.js';
import InterviewAnswer from '../src/models/InterviewAnswer.js';
import CodingActivity from '../src/models/CodingActivity.js';
import Bookmark from '../src/models/Bookmark.js';

let mongod;

// Minimal valid PDF with extractable text
function buildMinimalPdfBuffer(textContent) {
  const escaped = textContent.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const stream = `BT /F1 12 Tf 50 700 Td (${escaped}) Tj ET`;
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(stream)} >> stream\n${stream}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${obj}\n`;
  }
  const xrefPos = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await seedReferenceData();
});

after(async () => {
  setAiJsonGeneratorForTesting(null);
  await disconnectDB();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  setAiJsonGeneratorForTesting(null);
  await Promise.all([
    User.deleteMany({}),
    UserProgress.deleteMany({}),
    CompanyProgress.deleteMany({}),
    ResumeAnalysis.deleteMany({}),
    InterviewSession.deleteMany({}),
    InterviewAnswer.deleteMany({}),
    CodingActivity.deleteMany({}),
    Bookmark.deleteMany({}),
  ]);
});

async function registerTestUser(email = 'student1@example.com', name = 'Student One') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123!',
    college: 'IIIT',
    degree: 'B.Tech CSE',
    graduationYear: 2026,
    targetRole: 'Software Engineer',
  });
  return { token: res.body.data.token, user: res.body.data.user };
}

test('New student dashboard starts with zero progress and real DB stats', async () => {
  const { token } = await registerTestUser();

  const dashRes = await request(app)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(dashRes.status, 200);
  const { stats, difficultyDistribution, weeklyActivity, companyProgress, recentInterviews } =
    dashRes.body.data;

  assert.equal(stats.totalSolved, 0);
  assert.equal(stats.totalQuestionsCatalog, DSA_QUESTIONS_SEED.length);
  assert.equal(stats.currentStreak, 0);
  assert.equal(stats.overallProgressPercent, 0);
  assert.equal(difficultyDistribution.Easy.solved, 0);
  assert.equal(weeklyActivity.length, 7);
  assert.equal(companyProgress.length, 8);
  assert.equal(recentInterviews.length, 0);
});

test('DSA Tracker filtering, solving, notes, bookmarks, and user isolation', async () => {
  const userA = await registerTestUser('usera@example.com', 'User A');
  const userB = await registerTestUser('userb@example.com', 'User B');

  const listRes = await request(app)
    .get('/api/questions?topic=Arrays&difficulty=Easy')
    .set('Authorization', `Bearer ${userA.token}`);

  assert.equal(listRes.status, 200);
  assert.ok(listRes.body.data.questions.length >= 1);
  const q = listRes.body.data.questions[0];
  assert.equal(q.status, 'pending');

  // Mark solved with notes & solutionUrl for User A
  const solveRes = await request(app)
    .put(`/api/progress/${q._id}`)
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      status: 'solved',
      solutionUrl: 'https://github.com/example/two-sum',
      notes: 'Used hash map in O(n) time.',
    });
  assert.equal(solveRes.status, 200);
  assert.equal(solveRes.body.data.progress.status, 'solved');

  // Toggle bookmark for User A
  const bmRes = await request(app)
    .post('/api/bookmarks/toggle')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ itemType: 'question', itemId: q._id, note: 'Revise before Wissen' });
  assert.equal(bmRes.status, 201);
  assert.equal(bmRes.body.data.bookmarked, true);

  // User A dashboard should now show 1 solved and streak 1
  const dashA = await request(app)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${userA.token}`);
  assert.equal(dashA.body.data.stats.totalSolved, 1);
  assert.equal(dashA.body.data.stats.currentStreak, 1);

  // User B should still see 0 solved
  const dashB = await request(app)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${userB.token}`);
  assert.equal(dashB.body.data.stats.totalSolved, 0);
});

test('Company-wise preparation tracks and checklist persistence', async () => {
  const { token } = await registerTestUser();

  const companiesRes = await request(app)
    .get('/api/companies')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(companiesRes.status, 200);
  assert.equal(companiesRes.body.data.companies.length, 8);

  const wissenRes = await request(app)
    .get('/api/companies/wissen-technology')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(wissenRes.status, 200);
  const wissen = wissenRes.body.data.company;
  assert.equal(wissen.name, 'Wissen Technology');
  assert.ok(wissen.checklistItems.length >= 4);

  const firstTwoIds = wissen.checklistItems.slice(0, 2).map((i) => i.id);
  const updateRes = await request(app)
    .put('/api/companies/wissen-technology/progress')
    .set('Authorization', `Bearer ${token}`)
    .send({
      completedChecklistIds: firstTwoIds,
      notes: 'Focus on Java HashMap and SQL joins.',
    });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.completedCount, 2);
});

test('Profile management update and validation', async () => {
  const { token } = await registerTestUser();

  const updateRes = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({
      college: 'NIT Trichy',
      targetRole: 'Backend Engineer',
      technicalSkills: ['Java', 'Node.js', 'MongoDB', 'React'],
      githubUrl: 'https://github.com/shitanshu',
      linkedinUrl: 'https://linkedin.com/in/shitanshu',
    });

  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.user.college, 'NIT Trichy');
  assert.deepEqual(updateRes.body.data.user.technicalSkills, ['Java', 'Node.js', 'MongoDB', 'React']);

  const badUrlRes = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ githubUrl: 'not-a-valid-url' });
  assert.equal(badUrlRes.status, 400);
});

test('Resume upload validation, PDF extraction, AI analysis persistence, and missing API key error handling', async () => {
  const { token } = await registerTestUser();

  // Reject non-PDF file
  const nonPdfRes = await request(app)
    .post('/api/resume/analyze')
    .set('Authorization', `Bearer ${token}`)
    .field('targetRole', 'Software Engineer')
    .attach('resume', Buffer.from('plain text resume'), {
      filename: 'resume.txt',
      contentType: 'text/plain',
    });
  assert.equal(nonPdfRes.status, 400);

  // Valid PDF when GEMINI_API_KEY is missing returns 503 (never fake AI data)
  const validPdf = buildMinimalPdfBuffer(
    'Shitanshu Shekhar Software Engineer Java React Node.js Express MongoDB REST APIs Projects Code2Hire'
  );
  const originalGeminiKey = env.geminiApiKey;
  env.geminiApiKey = '';
  let noKeyRes;
  try {
    noKeyRes = await request(app)
      .post('/api/resume/analyze')
      .set('Authorization', `Bearer ${token}`)
      .field('targetRole', 'Software Engineer')
      .attach('resume', validPdf, {
        filename: 'shitanshu_resume.pdf',
        contentType: 'application/pdf',
      });
  } finally {
    env.geminiApiKey = originalGeminiKey;
  }
  assert.equal(noKeyRes.status, 503);

  // With AI JSON generator bound (verifying full pipeline + MongoDB persistence)
  setAiJsonGeneratorForTesting(async () => ({
    compatibilityScore: 81,
    skillsDetected: ['Java', 'React', 'Node.js', 'MongoDB'],
    missingSkills: ['Docker', 'Unit Testing'],
    projectFeedback: ['Strong full-stack project alignment.'],
    experienceFeedback: ['Add quantifiable latency or scale metrics.'],
    educationFeedback: ['Degree and graduation timeline clearly listed.'],
    weakBulletPoints: [
      {
        original: 'Built REST APIs using Express.',
        reason: 'Missing scope and performance outcome.',
        suggestion: 'Engineered 18 modular REST API endpoints with JWT auth and rate limiting.',
      },
    ],
    recommendations: ['Add automated test coverage metrics to project bullets.'],
    targetJobImprovements: ['Highlight SQL indexing and concurrency knowledge.'],
  }));

  const okRes = await request(app)
    .post('/api/resume/analyze')
    .set('Authorization', `Bearer ${token}`)
    .field('targetRole', 'Full Stack Engineer')
    .field('jobDescription', 'Looking for React, Node.js, MongoDB, Docker.')
    .attach('resume', validPdf, {
      filename: 'shitanshu_resume.pdf',
      contentType: 'application/pdf',
    });

  assert.equal(okRes.status, 201);
  assert.equal(okRes.body.data.analysis.compatibilityScore, 81);
  assert.ok(okRes.body.data.analysis.scoreDisclaimer.includes('AI-generated'));

  const historyRes = await request(app)
    .get('/api/resume')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(historyRes.status, 200);
  assert.equal(historyRes.body.data.analyses.length, 1);
});

test('AI Mock Interview full session lifecycle: start, answer, evaluate, complete report', async () => {
  const { token } = await registerTestUser();

  let callCount = 0;
  setAiJsonGeneratorForTesting(async (prompt) => {
    callCount += 1;
    if (prompt.includes('Generate question')) {
      return {
        questionText: `Explain Java HashMap collision handling (Q${callCount}).`,
        expectedKeyPoints: ['Hashing', 'Buckets', 'LinkedList vs Red-Black Tree', 'equals/hashCode'],
      };
    }
    if (prompt.includes("evaluating a candidate's response")) {
      return {
        technicalAccuracy: 8,
        explanationQuality: 8,
        communicationClarity: 9,
        completeness: 7,
        overallScore: 80,
        feedback: 'Clear explanation of bucket collisions and Java 8 treeification.',
        areasForImprovement: ['Mention load factor 0.75 and resizing.'],
        idealAnswerOutline: 'HashMap computes key hashCode, maps to bucket, resolves collisions via chaining/tree.',
      };
    }
    return {
      strengths: ['Strong understanding of Java internals.'],
      improvements: ['Discuss space-time trade-offs more explicitly.'],
      recommendation: 'Ready for technical round 1; continue practicing edge cases.',
    };
  });

  const startRes = await request(app)
    .post('/api/interviews/start')
    .set('Authorization', `Bearer ${token}`)
    .send({
      jobRole: 'Software Engineer',
      experienceLevel: 'Internship / Fresher',
      difficulty: 'Medium',
      category: 'Java',
      totalQuestions: 2,
    });

  assert.equal(startRes.status, 201);
  const sessionId = startRes.body.data.session._id;
  assert.equal(startRes.body.data.answers.length, 1);

  // Submit Q1
  const ans1Res = await request(app)
    .post(`/api/interviews/${sessionId}/answer`)
    .set('Authorization', `Bearer ${token}`)
    .send({
      questionNumber: 1,
      answerText: 'HashMap uses an array of buckets and converts linked lists to balanced trees at threshold 8.',
    });
  assert.equal(ans1Res.status, 200);
  assert.equal(ans1Res.body.data.session.status, 'in_progress');
  assert.equal(ans1Res.body.data.answers.length, 2);

  // Submit Q2 (final question)
  const ans2Res = await request(app)
    .post(`/api/interviews/${sessionId}/answer`)
    .set('Authorization', `Bearer ${token}`)
    .send({
      questionNumber: 2,
      answerText: 'Overriding equals requires overriding hashCode so equal objects map to the same bucket.',
    });
  assert.equal(ans2Res.status, 200);
  assert.equal(ans2Res.body.data.session.status, 'completed');
  assert.equal(ans2Res.body.data.session.overallScore, 80);
  assert.ok(ans2Res.body.data.session.summary.recommendation.length > 0);

  // Verify history persists
  const listRes = await request(app)
    .get('/api/interviews')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.sessions.length, 1);
  assert.equal(listRes.body.data.sessions[0].status, 'completed');
});

test('Global search across questions, companies, bookmarks, and DSA company filter', async () => {
  const { token } = await registerTestUser('searcher@example.com', 'Search User');

  // Filter DSA questions by company
  const wissenQuestions = await request(app)
    .get('/api/questions?company=Wissen%20Technology')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(wissenQuestions.status, 200);
  assert.ok(wissenQuestions.body.data.questions.length >= 4);
  assert.ok(wissenQuestions.body.data.filters.companies.includes('Wissen Technology'));

  // Bookmark one question and verify global search finds question, company, and bookmark
  const targetQ = wissenQuestions.body.data.questions[0];
  await request(app)
    .post('/api/bookmarks/toggle')
    .set('Authorization', `Bearer ${token}`)
    .send({ itemType: 'question', itemId: targetQ._id });

  const searchRes = await request(app)
    .get(`/api/search?q=${encodeURIComponent(targetQ.title.slice(0, 6))}`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.body.data.questions.length >= 1);
  assert.ok(searchRes.body.data.bookmarks.length >= 1);

  const companySearch = await request(app)
    .get('/api/search?q=Wissen')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(companySearch.status, 200);
  assert.equal(companySearch.body.data.companies[0].name, 'Wissen Technology');
});
