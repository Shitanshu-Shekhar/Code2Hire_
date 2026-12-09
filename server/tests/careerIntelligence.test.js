import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedReferenceData } from '../src/seed/seedDatabase.js';
import {
  setAiAudioTranscriberForTesting,
  setAiJsonGeneratorForTesting,
} from '../src/services/aiService.js';
import User from '../src/models/User.js';
import DSAQuestion from '../src/models/DSAQuestion.js';
import UserProgress from '../src/models/UserProgress.js';
import ResumeAnalysis from '../src/models/ResumeAnalysis.js';
import InterviewSession from '../src/models/InterviewSession.js';
import InterviewQuestion from '../src/models/InterviewQuestion.js';
import InterviewAnswer from '../src/models/InterviewAnswer.js';
import InterviewFeedback from '../src/models/InterviewFeedback.js';
import PlacementReadiness from '../src/models/PlacementReadiness.js';

let mongod;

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

function buildDummyWavBuffer() {
  const buf = Buffer.alloc(44 + 1600);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + 1600, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(8000, 24);
  buf.writeUInt32LE(16000, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(1600, 40);
  return buf;
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await seedReferenceData();
});

after(async () => {
  setAiJsonGeneratorForTesting(null);
  setAiAudioTranscriberForTesting(null);
  await disconnectDB();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  setAiJsonGeneratorForTesting(null);
  setAiAudioTranscriberForTesting(null);
  await Promise.all([
    User.deleteMany({}),
    UserProgress.deleteMany({}),
    ResumeAnalysis.deleteMany({}),
    InterviewSession.deleteMany({}),
    InterviewQuestion.deleteMany({}),
    InterviewAnswer.deleteMany({}),
    InterviewFeedback.deleteMany({}),
    PlacementReadiness.deleteMany({}),
  ]);
});

async function registerCandidate(email = 'career@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Career Candidate',
    email,
    password: 'Password123!',
    targetRole: 'Full Stack Engineer',
  });
  return res.body.data.token;
}

test('Resume-to-Interview AI extracts categorized questions and links directly into Voice Interview', async () => {
  const token = await registerCandidate('resume2int@example.com');

  setAiJsonGeneratorForTesting(async (prompt) => {
    if (prompt.includes('Compatibility score (0-100)')) {
      return {
        compatibilityScore: 84,
        skillsDetected: ['React', 'Node.js', 'MongoDB', 'JWT'],
        missingSkills: ['Redis', 'Docker'],
        projects: [
          {
            name: 'Code2Hire',
            techStack: ['React', 'Express', 'MongoDB', 'JWT'],
            summary: 'Placement prep SaaS platform with JWT auth and Gemini AI.',
          },
        ],
        experienceHighlights: ['Built full-stack REST APIs with Mongoose indexes.'],
        achievements: ['Solved 150+ algorithmic problems.'],
        keyTopics: ['JWT Authentication', 'MongoDB Indexing', 'React Hooks'],
        generatedQuestions: {
          projectBased: [
            {
              question: 'How did you structure JWT middleware and token expiration in Code2Hire?',
              focusTopic: 'JWT Authentication',
              reason: 'Directly mentioned in your Code2Hire project.',
            },
          ],
          technical: [
            {
              question: 'Why did you add compound indexes on UserProgress in MongoDB?',
              focusTopic: 'MongoDB Indexing',
              reason: 'Referenced in your backend stack.',
            },
          ],
          programming: [
            {
              question: 'How would you optimize React state re-renders in a large table?',
              focusTopic: 'React Hooks',
              reason: 'Relates to your React frontend experience.',
            },
          ],
          hr: [
            {
              question: 'Tell me about the hardest debugging challenge you solved in Code2Hire.',
              focusTopic: 'Ownership',
              reason: 'Behavioral grounding on your flagship project.',
            },
          ],
        },
        projectFeedback: ['Clear project architecture.'],
        experienceFeedback: ['Add latency metrics.'],
        educationFeedback: ['Degree listed clearly.'],
        weakBulletPoints: [],
        recommendations: ['Practice system design for Redis caching.'],
        targetJobImprovements: ['Highlight automated integration testing.'],
      };
    }

    if (prompt.includes('preparing personalized interview questions')) {
      return {
        projectBased: [
          {
            question: 'Walk through your MongoDB schema choices for Code2Hire.',
            focusTopic: 'MongoDB',
            reason: 'Regenerated project question.',
          },
        ],
        technical: [],
        programming: [],
        hr: [],
      };
    }

    return {
      questionText: 'In your Code2Hire project, how did you secure JWT authentication in Express?',
      categoryTag: 'Resume-based',
      expectedKeyPoints: ['Bearer token', 'bcryptjs', 'protect middleware'],
      isFollowUp: false,
      adaptiveReason: 'Grounded in uploaded resume project Code2Hire.',
      sourceResumeTopics: ['JWT', 'Express', 'MongoDB'],
    };
  });

  const pdf = buildMinimalPdfBuffer(
    'Shitanshu Shekhar Projects Code2Hire React Node.js Express MongoDB JWT Authentication REST APIs'
  );
  const uploadRes = await request(app)
    .post('/api/resume/analyze')
    .set('Authorization', `Bearer ${token}`)
    .field('targetRole', 'Full Stack Engineer')
    .attach('resume', pdf, { filename: 'resume.pdf', contentType: 'application/pdf' });

  assert.equal(uploadRes.status, 201);
  const analysis = uploadRes.body.data.analysis;
  assert.equal(analysis.projects.length, 1);
  assert.equal(analysis.generatedQuestions.projectBased.length, 1);
  assert.equal(analysis.generatedQuestions.technical.length, 1);
  assert.equal(analysis.generatedQuestions.programming.length, 1);
  assert.equal(analysis.generatedQuestions.hr.length, 1);

  // Start Voice Interview linked to this resumeAnalysisId
  const voiceStart = await request(app)
    .post('/api/interviews/voice/start')
    .set('Authorization', `Bearer ${token}`)
    .send({
      interviewType: 'Resume-based',
      difficulty: 'Intermediate',
      targetCompany: 'Wissen Technology',
      jobRole: 'Full Stack Engineer',
      totalQuestions: 3,
      durationMinutes: 15,
      resumeAnalysisId: analysis._id,
    });

  assert.equal(voiceStart.status, 201);
  assert.equal(voiceStart.body.data.session.resumeAnalysisId, analysis._id);
  assert.ok(voiceStart.body.data.questions[0].questionText.includes('Code2Hire'));

  // Regenerate resume questions endpoint
  const regenRes = await request(app)
    .post(`/api/resume/${analysis._id}/questions`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(regenRes.status, 200);
  assert.equal(regenRes.body.data.analysis.generatedQuestions.projectBased.length, 1);
});

test('Placement Readiness Engine distinguishes unassessed pillars from zero and tracks real DB improvements', async () => {
  const token = await registerCandidate('readiness@example.com');
  const otherToken = await registerCandidate('other@example.com');

  // 1. Fresh user: DSA assessed at 0, Technical/Resume/Communication must be Not Assessed (null)
  const freshOverview = await request(app)
    .get('/api/readiness?targetCompany=Wissen%20Technology&jobRole=Software%20Engineer')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(freshOverview.status, 200);
  const fresh = freshOverview.body.data.liveMetrics;
  assert.equal(fresh.scores.dsaScore, 0);
  assert.equal(fresh.assessmentCoverage.dsaAssessed, true);
  assert.equal(fresh.assessmentCoverage.technicalAssessed, false);
  assert.equal(fresh.scores.technicalSkillsScore, null);
  assert.equal(fresh.assessmentCoverage.resumeAssessed, false);
  assert.equal(fresh.scores.resumeScore, null);
  assert.equal(fresh.assessmentCoverage.communicationAssessed, false);
  assert.equal(fresh.scores.communicationScore, null);

  // 2. Solve 3 DSA questions + complete 1 Voice Interview -> readiness increases deterministically
  const questions = await DSAQuestion.find().limit(3).lean();
  for (const q of questions) {
    await request(app)
      .put(`/api/progress/${q._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'solved' });
  }

  setAiAudioTranscriberForTesting(async () => ({
    transcript: 'HashMap uses an array of buckets and converts linked lists to trees at threshold 8.',
    isSilent: false,
    speechObservations: 'Clear articulation.',
  }));

  setAiJsonGeneratorForTesting(async (prompt) => {
    if (prompt.includes('Generate spoken-friendly question')) {
      return {
        questionText: 'Explain Java HashMap collision handling.',
        categoryTag: 'Technical',
        expectedKeyPoints: ['Buckets', 'Treeification'],
        isFollowUp: false,
        adaptiveReason: 'Core Java',
        sourceResumeTopics: [],
      };
    }
    if (prompt.includes('SPOKEN answer transcript')) {
      return {
        technicalCorrectness: 8,
        conceptClarity: 8,
        relevance: 9,
        communicationClarity: 8,
        answerStructure: 8,
        overallScore: 82,
        explanation: 'Solid explanation.',
        missingTechnicalPoints: ['Load factor 0.75'],
        betterSampleAnswer: 'Sample...',
        speechCharacteristicsNote: 'Clear.',
      };
    }
    if (prompt.includes('final completion report')) {
      return {
        strengths: ['Clear Java knowledge.'],
        improvements: ['Cover resizing threshold.'],
        strongestAnswers: ['Q1: HashMap'],
        weakestAnswers: [],
        incorrectOrIncomplete: [],
        recommendedTopicsToRevise: ['Java Collections'],
        previousComparison: 'Baseline.',
        recommendation: 'Good progress.',
      };
    }
    // Placement readiness guidance AI
    return {
      strengths: ['Active DSA momentum with 3 problems solved.'],
      weaknesses: ['Resume has not been analyzed yet.'],
      roadmap: [
        {
          phase: 'Phase 1',
          title: 'Upload Resume & Core Arrays',
          focusAreas: ['PDF Resume Audit', 'Arrays'],
          targetOutcome: 'Baseline all 4 readiness pillars.',
        },
      ],
      dailyTasks: [
        {
          task: 'Upload your PDF resume in Resume Analyzer.',
          category: 'Resume',
          priority: 'High',
          estimatedMinutes: 15,
        },
      ],
      nextRecommendedAction: 'Upload your PDF resume to complete your readiness profile.',
    };
  });

  const vStart = await request(app)
    .post('/api/interviews/voice/start')
    .set('Authorization', `Bearer ${token}`)
    .send({
      interviewType: 'Technical',
      difficulty: 'Intermediate',
      targetCompany: 'Wissen Technology',
      jobRole: 'Software Engineer',
      totalQuestions: 1,
      durationMinutes: 10,
    });
  await request(app)
    .post(`/api/interviews/voice/${vStart.body.data.session._id}/answer`)
    .set('Authorization', `Bearer ${token}`)
    .field('questionNumber', '1')
    .attach('audio', buildDummyWavBuffer(), { filename: 'ans.wav', contentType: 'audio/wav' });

  // Generate & persist readiness report
  const analyzeRes = await request(app)
    .post('/api/readiness/analyze')
    .set('Authorization', `Bearer ${token}`)
    .send({ targetCompany: 'Wissen Technology', jobRole: 'Software Engineer' });

  assert.equal(analyzeRes.status, 201);
  const report = analyzeRes.body.data.report;
  assert.ok(report.overallReadinessScore > 0);
  assert.equal(report.assessmentCoverage.dsaAssessed, true);
  assert.equal(report.assessmentCoverage.technicalAssessed, true);
  assert.equal(report.assessmentCoverage.communicationAssessed, true);
  assert.equal(report.assessmentCoverage.resumeAssessed, false);
  assert.equal(report.scores.resumeScore, null);
  assert.equal(report.roadmap.length, 1);
  assert.equal(report.dailyTasks.length, 1);

  // User isolation on delete
  const forbiddenDel = await request(app)
    .delete(`/api/readiness/${report._id}`)
    .set('Authorization', `Bearer ${otherToken}`);
  assert.equal(forbiddenDel.status, 404);

  const okDel = await request(app)
    .delete(`/api/readiness/${report._id}`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(okDel.status, 200);
});
