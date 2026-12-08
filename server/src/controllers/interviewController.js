import InterviewSession, {
  EXPERIENCE_LEVELS,
  INTERVIEW_CATEGORIES,
  INTERVIEW_DIFFICULTIES,
} from '../models/InterviewSession.js';
import InterviewAnswer from '../models/InterviewAnswer.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  evaluateInterviewAnswerWithAI,
  generateInterviewQuestionWithAI,
  generateInterviewSummaryWithAI,
} from '../services/aiService.js';
import { recordCodingActivity } from '../services/activityService.js';

export const getInterviewMetadata = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      categories: INTERVIEW_CATEGORIES,
      experienceLevels: EXPERIENCE_LEVELS,
      difficulties: INTERVIEW_DIFFICULTIES,
    },
  });
});

export const startInterviewSession = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { jobRole, experienceLevel, difficulty, category, totalQuestions = 5 } = req.body;

  const firstQuestion = await generateInterviewQuestionWithAI({
    jobRole: jobRole.trim(),
    experienceLevel,
    difficulty,
    category,
    questionNumber: 1,
    totalQuestions: Number(totalQuestions),
    previousQuestions: [],
  });

  const session = await InterviewSession.create({
    userId,
    jobRole: jobRole.trim(),
    experienceLevel,
    difficulty,
    category,
    totalQuestions: Number(totalQuestions),
    currentQuestionIndex: 1,
    status: 'in_progress',
  });

  const questionRecord = await InterviewAnswer.create({
    sessionId: session._id,
    userId,
    questionNumber: 1,
    questionText: firstQuestion.questionText,
    expectedKeyPoints: firstQuestion.expectedKeyPoints,
  });

  res.status(201).json({
    success: true,
    message: 'Mock interview session started.',
    data: {
      session,
      answers: [questionRecord],
    },
  });
});

export const listInterviewSessions = asyncHandler(async (req, res) => {
  const sessions = await InterviewSession.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  res.status(200).json({
    success: true,
    data: { sessions },
  });
});

export const getInterviewSession = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.sessionId,
    userId: req.user._id,
  }).lean();

  if (!session) {
    throw new ApiError(404, 'Interview session not found.');
  }

  const answers = await InterviewAnswer.find({
    sessionId: session._id,
    userId: req.user._id,
  })
    .sort({ questionNumber: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: { session, answers },
  });
});

export const submitInterviewAnswer = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sessionId } = req.params;
  const { questionNumber, answerText } = req.body;

  const session = await InterviewSession.findOne({ _id: sessionId, userId });
  if (!session) {
    throw new ApiError(404, 'Interview session not found.');
  }
  if (session.status === 'completed') {
    throw new ApiError(400, 'This interview session is already completed.');
  }

  const answerDoc = await InterviewAnswer.findOne({
    sessionId: session._id,
    userId,
    questionNumber: Number(questionNumber),
  });

  if (!answerDoc) {
    throw new ApiError(404, 'Interview question not found in this session.');
  }
  if (answerDoc.evaluation) {
    throw new ApiError(400, 'This question has already been evaluated.');
  }

  const evaluation = await evaluateInterviewAnswerWithAI({
    jobRole: session.jobRole,
    experienceLevel: session.experienceLevel,
    difficulty: session.difficulty,
    category: session.category,
    questionText: answerDoc.questionText,
    expectedKeyPoints: answerDoc.expectedKeyPoints,
    answerText: answerText.trim(),
  });

  answerDoc.answerText = answerText.trim();
  answerDoc.evaluation = evaluation;
  answerDoc.answeredAt = new Date();
  await answerDoc.save();

  let nextQuestion = null;
  const currentNum = Number(questionNumber);

  if (currentNum < session.totalQuestions) {
    const existingAnswers = await InterviewAnswer.find({ sessionId: session._id })
      .sort({ questionNumber: 1 })
      .lean();
    const previousQuestions = existingAnswers.map((a) => a.questionText);

    const generatedNext = await generateInterviewQuestionWithAI({
      jobRole: session.jobRole,
      experienceLevel: session.experienceLevel,
      difficulty: session.difficulty,
      category: session.category,
      questionNumber: currentNum + 1,
      totalQuestions: session.totalQuestions,
      previousQuestions,
    });

    nextQuestion = await InterviewAnswer.create({
      sessionId: session._id,
      userId,
      questionNumber: currentNum + 1,
      questionText: generatedNext.questionText,
      expectedKeyPoints: generatedNext.expectedKeyPoints,
    });

    session.currentQuestionIndex = currentNum + 1;
    await session.save();
  } else {
    const allAnswers = await InterviewAnswer.find({ sessionId: session._id })
      .sort({ questionNumber: 1 })
      .lean();

    const finalReport = await generateInterviewSummaryWithAI({
      session,
      answers: allAnswers,
    });

    session.status = 'completed';
    session.overallScore = finalReport.overallScore;
    session.summary = finalReport.summary;
    session.completedAt = new Date();
    await session.save();

    await recordCodingActivity(userId, 'interviewsCompletedCount', 1);
  }

  const updatedAnswers = await InterviewAnswer.find({ sessionId: session._id })
    .sort({ questionNumber: 1 })
    .lean();

  res.status(200).json({
    success: true,
    message:
      session.status === 'completed'
        ? 'Answer evaluated and final interview report generated.'
        : 'Answer evaluated. Next question ready.',
    data: {
      session,
      evaluatedAnswer: answerDoc,
      nextQuestion,
      answers: updatedAnswers,
    },
  });
});

export const deleteInterviewSession = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOneAndDelete({
    _id: req.params.sessionId,
    userId: req.user._id,
  });

  if (!session) {
    throw new ApiError(404, 'Interview session not found.');
  }

  await InterviewAnswer.deleteMany({ sessionId: session._id, userId: req.user._id });

  res.status(200).json({
    success: true,
    message: 'Interview session deleted.',
  });
});
