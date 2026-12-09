import InterviewSession, {
  VOICE_DIFFICULTIES,
  VOICE_INTERVIEW_TYPES,
} from '../models/InterviewSession.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import InterviewAnswer from '../models/InterviewAnswer.js';
import InterviewFeedback from '../models/InterviewFeedback.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  evaluateVoiceAnswerWithAI,
  generateVoiceInterviewQuestionWithAI,
  generateVoiceInterviewReportWithAI,
  transcribeAudioWithAI,
} from '../services/aiService.js';
import {
  deleteInterviewAudio,
  normalizeAudioMimeType,
  readInterviewAudio,
  saveInterviewAudio,
} from '../services/audioStorageService.js';
import { recordCodingActivity } from '../services/activityService.js';

async function loadSessionBundle(sessionId, userId) {
  const session = await InterviewSession.findOne({ _id: sessionId, userId }).lean();
  if (!session) {
    throw new ApiError(404, 'Voice interview session not found.');
  }

  const [questions, answers, feedbacks] = await Promise.all([
    InterviewQuestion.find({ sessionId, userId }).sort({ questionNumber: 1 }).lean(),
    InterviewAnswer.find({ sessionId, userId }).sort({ questionNumber: 1 }).lean(),
    InterviewFeedback.find({ sessionId, userId }).sort({ questionNumber: 1 }).lean(),
  ]);

  return { session, questions, answers, feedbacks };
}

export const getVoiceInterviewMeta = asyncHandler(async (req, res) => {
  const resumes = await ResumeAnalysis.find({ userId: req.user._id })
    .select('fileName targetRole compatibilityScore skillsDetected createdAt')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  res.status(200).json({
    success: true,
    data: {
      interviewTypes: VOICE_INTERVIEW_TYPES,
      difficulties: VOICE_DIFFICULTIES,
      durations: [10, 15, 20, 30],
      resumes,
    },
  });
});

export const listVoiceInterviewSessions = asyncHandler(async (req, res) => {
  const sessions = await InterviewSession.find({ userId: req.user._id, mode: 'voice' })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  res.status(200).json({
    success: true,
    data: { sessions },
  });
});

export const startVoiceInterviewSession = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const {
    interviewType,
    difficulty,
    targetCompany = '',
    jobRole,
    totalQuestions = 5,
    durationMinutes = 15,
    resumeAnalysisId = null,
  } = req.body;

  let resumeContext = null;
  if (resumeAnalysisId) {
    resumeContext = await ResumeAnalysis.findOne({ _id: resumeAnalysisId, userId }).lean();
    if (!resumeContext) {
      throw new ApiError(404, 'Selected resume analysis was not found.');
    }
  } else if (interviewType === 'Resume-based') {
    resumeContext = await ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean();
  }

  const totalCount = Number(totalQuestions) || 5;
  const firstQ = await generateVoiceInterviewQuestionWithAI({
    jobRole: jobRole.trim(),
    targetCompany: targetCompany.trim(),
    interviewType,
    difficulty,
    questionNumber: 1,
    totalQuestions: totalCount,
    previousQAs: [],
    resumeContext,
  });

  const session = await InterviewSession.create({
    userId,
    mode: 'voice',
    interviewType,
    difficulty,
    targetCompany: targetCompany.trim(),
    jobRole: jobRole.trim(),
    durationMinutes: Number(durationMinutes) || 15,
    resumeAnalysisId: resumeContext?._id || null,
    category: interviewType === 'HR' ? 'HR' : 'Mixed',
    experienceLevel: 'Internship / Fresher',
    totalQuestions: totalCount,
    currentQuestionIndex: 1,
    status: 'in_progress',
  });

  const questionDoc = await InterviewQuestion.create({
    sessionId: session._id,
    userId,
    questionNumber: 1,
    categoryTag: firstQ.categoryTag,
    questionText: firstQ.questionText,
    expectedKeyPoints: firstQ.expectedKeyPoints,
    isFollowUp: false,
    adaptiveReason: firstQ.adaptiveReason,
    sourceResumeTopics: firstQ.sourceResumeTopics,
  });

  const answerDoc = await InterviewAnswer.create({
    sessionId: session._id,
    questionId: questionDoc._id,
    userId,
    questionNumber: 1,
    questionText: firstQ.questionText,
    expectedKeyPoints: firstQ.expectedKeyPoints,
  });

  res.status(201).json({
    success: true,
    message: 'Voice mock interview started.',
    data: {
      session,
      questions: [questionDoc],
      answers: [answerDoc],
      feedbacks: [],
    },
  });
});

export const getVoiceInterviewSession = asyncHandler(async (req, res) => {
  const bundle = await loadSessionBundle(req.params.sessionId, req.user._id);
  res.status(200).json({
    success: true,
    data: bundle,
  });
});

export const submitVoiceInterviewAnswer = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sessionId } = req.params;
  const questionNumber = Number(req.body.questionNumber);
  const durationSeconds = Number(req.body.durationSeconds) || 0;

  if (!req.file || !req.file.buffer) {
    throw new ApiError(400, 'Please record your spoken answer before submitting.');
  }

  const session = await InterviewSession.findOne({ _id: sessionId, userId, mode: 'voice' });
  if (!session) {
    throw new ApiError(404, 'Voice interview session not found.');
  }
  if (session.status === 'completed') {
    throw new ApiError(400, 'This voice interview session is already completed.');
  }

  const [questionDoc, answerDoc] = await Promise.all([
    InterviewQuestion.findOne({ sessionId, userId, questionNumber }),
    InterviewAnswer.findOne({ sessionId, userId, questionNumber }),
  ]);

  if (!questionDoc || !answerDoc) {
    throw new ApiError(404, 'Interview question not found in this session.');
  }
  if (answerDoc.answeredAt) {
    throw new ApiError(400, 'This question has already been submitted and evaluated.');
  }

  let resumeContext = null;
  if (session.resumeAnalysisId) {
    resumeContext = await ResumeAnalysis.findOne({ _id: session.resumeAnalysisId, userId }).lean();
  }

  // 1. Transcribe spoken audio via Gemini multimodal audio
  const cleanMime = normalizeAudioMimeType(req.file.mimetype);
  const transcription = await transcribeAudioWithAI({
    audioBuffer: req.file.buffer,
    mimeType: cleanMime,
  });

  // 2. Evaluate transcript with Gemini AI
  const feedbackResult = await evaluateVoiceAnswerWithAI({
    jobRole: session.jobRole,
    targetCompany: session.targetCompany,
    interviewType: session.interviewType,
    difficulty: session.difficulty,
    questionText: questionDoc.questionText,
    expectedKeyPoints: questionDoc.expectedKeyPoints,
    transcript: transcription.transcript,
    speechObservations: transcription.speechObservations,
    resumeContext,
  });

  // 3. Persist audio file safely on disk (never large binary inside MongoDB)
  const storedAudio = await saveInterviewAudio({
    userId,
    sessionId,
    questionNumber,
    buffer: req.file.buffer,
    mimeType: cleanMime,
  });

  try {
    answerDoc.transcript = transcription.transcript;
    answerDoc.answerText = transcription.transcript;
    answerDoc.audioMetadata = {
      ...storedAudio,
      durationSeconds,
    };
    answerDoc.evaluation = {
      technicalAccuracy: feedbackResult.technicalCorrectness,
      explanationQuality: feedbackResult.conceptClarity,
      communicationClarity: feedbackResult.communicationClarity,
      completeness: feedbackResult.answerStructure,
      overallScore: feedbackResult.overallScore,
      feedback: feedbackResult.explanation,
      areasForImprovement: feedbackResult.missingTechnicalPoints,
      idealAnswerOutline: feedbackResult.betterSampleAnswer,
    };
    answerDoc.answeredAt = new Date();
    await answerDoc.save();

    await InterviewFeedback.create({
      sessionId: session._id,
      answerId: answerDoc._id,
      userId,
      questionNumber,
      ...feedbackResult,
    });

    if (questionNumber < session.totalQuestions) {
      const [allQuestions, allAnswers] = await Promise.all([
        InterviewQuestion.find({ sessionId: session._id }).sort({ questionNumber: 1 }).lean(),
        InterviewAnswer.find({ sessionId: session._id }).sort({ questionNumber: 1 }).lean(),
      ]);

      const previousQAs = allQuestions.map((q) => {
        const a = allAnswers.find((ans) => ans.questionNumber === q.questionNumber);
        return {
          questionNumber: q.questionNumber,
          questionText: q.questionText,
          transcript: a?.transcript || '',
        };
      });

      const nextQData = await generateVoiceInterviewQuestionWithAI({
        jobRole: session.jobRole,
        targetCompany: session.targetCompany,
        interviewType: session.interviewType,
        difficulty: session.difficulty,
        questionNumber: questionNumber + 1,
        totalQuestions: session.totalQuestions,
        previousQAs,
        lastEvaluation: feedbackResult,
        resumeContext,
      });

      const nextQuestionDoc = await InterviewQuestion.create({
        sessionId: session._id,
        userId,
        questionNumber: questionNumber + 1,
        categoryTag: nextQData.categoryTag,
        questionText: nextQData.questionText,
        expectedKeyPoints: nextQData.expectedKeyPoints,
        isFollowUp: nextQData.isFollowUp,
        adaptiveReason: nextQData.adaptiveReason,
        sourceResumeTopics: nextQData.sourceResumeTopics,
      });

      await InterviewAnswer.create({
        sessionId: session._id,
        questionId: nextQuestionDoc._id,
        userId,
        questionNumber: questionNumber + 1,
        questionText: nextQData.questionText,
        expectedKeyPoints: nextQData.expectedKeyPoints,
      });

      session.currentQuestionIndex = questionNumber + 1;
      await session.save();
    } else {
      await finalizeVoiceSession(session, userId);
    }
  } catch (err) {
    // Cleanup orphaned audio file if DB persistence fails
    await deleteInterviewAudio(storedAudio.fileKey);
    throw err;
  }

  const bundle = await loadSessionBundle(session._id, userId);

  res.status(200).json({
    success: true,
    message:
      bundle.session.status === 'completed'
        ? 'Final spoken answer evaluated and completion report ready.'
        : 'Spoken answer transcribed and evaluated. Adaptive follow-up ready.',
    data: bundle,
  });
});

async function finalizeVoiceSession(session, userId) {
  const [allQuestions, allAnswers, allFeedbacks, previousSession] = await Promise.all([
    InterviewQuestion.find({ sessionId: session._id, userId }).sort({ questionNumber: 1 }).lean(),
    InterviewAnswer.find({ sessionId: session._id, userId, answeredAt: { $ne: null } })
      .sort({ questionNumber: 1 })
      .lean(),
    InterviewFeedback.find({ sessionId: session._id, userId }).sort({ questionNumber: 1 }).lean(),
    InterviewSession.findOne({
      userId,
      mode: 'voice',
      status: 'completed',
      _id: { $ne: session._id },
    })
      .sort({ completedAt: -1 })
      .lean(),
  ]);

  if (allAnswers.length === 0) {
    session.status = 'completed';
    session.overallScore = 0;
    session.completedAt = new Date();
    session.summary = {
      strengths: [],
      improvements: ['No spoken answers were submitted before ending the session.'],
      technicalKnowledgeScore: 0,
      communicationScore: 0,
      completenessScore: 0,
      strongestAnswers: [],
      weakestAnswers: [],
      incorrectOrIncomplete: [],
      recommendedTopicsToRevise: [],
      previousComparison: previousSession
        ? `Previous completed session scored ${previousSession.overallScore}%.`
        : 'No previous completed voice interview for comparison.',
      recommendation: 'Session ended early without recorded answers. Start a new session when ready.',
      breakdown: {
        technicalAccuracy: 0,
        explanationQuality: 0,
        communicationClarity: 0,
        completeness: 0,
      },
    };
    await session.save();
    return;
  }

  const qaItems = allAnswers.map((ans) => {
    const q = allQuestions.find((qq) => qq.questionNumber === ans.questionNumber);
    const fb = allFeedbacks.find((f) => f.questionNumber === ans.questionNumber);
    return {
      questionNumber: ans.questionNumber,
      questionText: q?.questionText || ans.questionText,
      transcript: ans.transcript,
      feedback: fb,
    };
  });

  const report = await generateVoiceInterviewReportWithAI({
    session,
    qaItems,
    previousSession,
  });

  session.status = 'completed';
  session.overallScore = report.overallScore;
  session.summary = report.summary;
  session.completedAt = new Date();
  await session.save();

  await recordCodingActivity(userId, 'interviewsCompletedCount', 1);
}

export const completeVoiceInterviewEarly = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const session = await InterviewSession.findOne({
    _id: req.params.sessionId,
    userId,
    mode: 'voice',
  });

  if (!session) {
    throw new ApiError(404, 'Voice interview session not found.');
  }

  if (session.status !== 'completed') {
    await finalizeVoiceSession(session, userId);
  }

  const bundle = await loadSessionBundle(session._id, userId);
  res.status(200).json({
    success: true,
    message: 'Voice interview finalized.',
    data: bundle,
  });
});

export const getVoiceAnswerAudio = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sessionId, questionNumber } = req.params;

  const answer = await InterviewAnswer.findOne({
    sessionId,
    userId,
    questionNumber: Number(questionNumber),
  }).lean();

  if (!answer || !answer.audioMetadata?.fileKey) {
    throw new ApiError(404, 'Audio recording not found for this answer.');
  }

  const buffer = await readInterviewAudio(answer.audioMetadata.fileKey, userId);
  res.setHeader('Content-Type', answer.audioMetadata.mimeType || 'audio/webm');
  res.setHeader('Content-Length', buffer.length);
  res.status(200).send(buffer);
});

export const deleteVoiceInterviewSession = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sessionId } = req.params;

  const session = await InterviewSession.findOneAndDelete({ _id: sessionId, userId, mode: 'voice' });
  if (!session) {
    throw new ApiError(404, 'Voice interview session not found.');
  }

  const answers = await InterviewAnswer.find({ sessionId, userId }).lean();
  await Promise.all([
    ...answers.map((a) => deleteInterviewAudio(a.audioMetadata?.fileKey)),
    InterviewQuestion.deleteMany({ sessionId, userId }),
    InterviewAnswer.deleteMany({ sessionId, userId }),
    InterviewFeedback.deleteMany({ sessionId, userId }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Voice interview session deleted.',
  });
});
