import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import {
  setAiAudioTranscriberForTesting,
  setAiJsonGeneratorForTesting,
} from '../src/services/aiService.js';
import User from '../src/models/User.js';
import InterviewSession from '../src/models/InterviewSession.js';
import InterviewQuestion from '../src/models/InterviewQuestion.js';
import InterviewAnswer from '../src/models/InterviewAnswer.js';
import InterviewFeedback from '../src/models/InterviewFeedback.js';

let mongod;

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
    InterviewSession.deleteMany({}),
    InterviewQuestion.deleteMany({}),
    InterviewAnswer.deleteMany({}),
    InterviewFeedback.deleteMany({}),
  ]);
});

async function createVoiceUser(email = 'voice1@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Voice Candidate',
    email,
    password: 'Password123!',
    targetRole: 'Software Engineer',
  });
  return res.body.data.token;
}

test('Voice AI Mock Interview full workflow: start, audio upload, transcription, adaptive follow-up, audio playback, report, isolation, delete', async () => {
  const tokenA = await createVoiceUser('voicea@example.com');
  const tokenB = await createVoiceUser('voiceb@example.com');

  let qTurn = 0;
  setAiJsonGeneratorForTesting(async (prompt) => {
    if (prompt.includes('Generate spoken-friendly question')) {
      qTurn += 1;
      return {
        questionText:
          qTurn === 1
            ? 'Walk me through how JWT authentication works in an Express application.'
            : 'Since you mentioned stateless tokens, how would you handle token revocation?',
        categoryTag: qTurn === 1 ? 'Technical' : 'Follow-up',
        expectedKeyPoints: ['Header/Payload/Signature', 'Secret verification', 'Stateless auth'],
        isFollowUp: qTurn > 1,
        adaptiveReason: qTurn > 1 ? 'Probing deeper into JWT revocation trade-offs.' : 'Initial question',
        sourceResumeTopics: ['Express', 'JWT'],
      };
    }

    if (prompt.includes("SPOKEN answer transcript")) {
      return {
        technicalCorrectness: 8,
        conceptClarity: 9,
        relevance: 9,
        communicationClarity: 8,
        answerStructure: 8,
        overallScore: 84,
        explanation: 'Clear explanation of JWT signing and middleware verification.',
        missingTechnicalPoints: ['Mention short expiration and refresh token rotation.'],
        betterSampleAnswer: 'A JWT consists of header, payload, and HMAC/RSA signature...',
        speechCharacteristicsNote: 'Well-paced technical explanation with clear structure.',
      };
    }

    return {
      strengths: ['Strong grasp of Express JWT middleware.'],
      improvements: ['Cover refresh token rotation strategies.'],
      strongestAnswers: ['Q1: Clear walkthrough of JWT signing and verification.'],
      weakestAnswers: [],
      incorrectOrIncomplete: [],
      recommendedTopicsToRevise: ['Refresh Token Rotation', 'OAuth 2.0'],
      previousComparison: 'Baseline voice interview completed.',
      recommendation: 'Ready for backend technical screening.',
    };
  });

  // Start Voice Interview
  const startRes = await request(app)
    .post('/api/interviews/voice/start')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({
      interviewType: 'Technical',
      difficulty: 'Intermediate',
      targetCompany: 'Wissen Technology',
      jobRole: 'Backend Engineer',
      totalQuestions: 2,
      durationMinutes: 15,
    });

  assert.equal(startRes.status, 201);
  const sessionId = startRes.body.data.session._id;
  assert.equal(startRes.body.data.session.mode, 'voice');
  assert.equal(startRes.body.data.questions.length, 1);

  // Reject missing audio
  const missingAudioRes = await request(app)
    .post(`/api/interviews/voice/${sessionId}/answer`)
    .set('Authorization', `Bearer ${tokenA}`)
    .field('questionNumber', '1');
  assert.equal(missingAudioRes.status, 400);

  // Bind audio transcriber
  setAiAudioTranscriberForTesting(async () => ({
    transcript:
      'When a user logs in, Express signs a JWT using our secret and verifies the Bearer token in auth middleware.',
    isSilent: false,
    speechObservations: 'Steady pacing and clear articulation.',
  }));

  const wavBuf = buildDummyWavBuffer();

  // Submit Q1 audio
  const ans1Res = await request(app)
    .post(`/api/interviews/voice/${sessionId}/answer`)
    .set('Authorization', `Bearer ${tokenA}`)
    .field('questionNumber', '1')
    .field('durationSeconds', '12')
    .attach('audio', wavBuf, { filename: 'q1.wav', contentType: 'audio/wav' });

  assert.equal(ans1Res.status, 200);
  assert.equal(ans1Res.body.data.questions.length, 2);
  assert.equal(ans1Res.body.data.questions[1].isFollowUp, true);
  assert.equal(ans1Res.body.data.feedbacks.length, 1);
  assert.equal(ans1Res.body.data.feedbacks[0].overallScore, 84);
  assert.ok(ans1Res.body.data.answers[0].audioMetadata.fileKey);

  // Audio playback authorized for User A, forbidden for User B
  const audioOk = await request(app)
    .get(`/api/interviews/voice/${sessionId}/audio/1`)
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(audioOk.status, 200);

  const audioForbidden = await request(app)
    .get(`/api/interviews/voice/${sessionId}/audio/1`)
    .set('Authorization', `Bearer ${tokenB}`);
  assert.equal(audioForbidden.status, 404);

  // Submit Q2 audio -> completes session
  const ans2Res = await request(app)
    .post(`/api/interviews/voice/${sessionId}/answer`)
    .set('Authorization', `Bearer ${tokenA}`)
    .field('questionNumber', '2')
    .field('durationSeconds', '15')
    .attach('audio', wavBuf, { filename: 'q2.wav', contentType: 'audio/wav' });

  assert.equal(ans2Res.status, 200);
  assert.equal(ans2Res.body.data.session.status, 'completed');
  assert.equal(ans2Res.body.data.session.overallScore, 84);
  assert.equal(ans2Res.body.data.session.summary.technicalKnowledgeScore, 85);
  assert.equal(ans2Res.body.data.session.summary.communicationScore, 80);

  // Delete session cleans up DB & audio
  const delRes = await request(app)
    .delete(`/api/interviews/voice/${sessionId}`)
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(delRes.status, 200);

  const afterDelAudio = await request(app)
    .get(`/api/interviews/voice/${sessionId}/audio/1`)
    .set('Authorization', `Bearer ${tokenA}`);
  assert.equal(afterDelAudio.status, 404);
});
