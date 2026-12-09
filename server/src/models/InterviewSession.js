import mongoose from 'mongoose';

export const INTERVIEW_CATEGORIES = [
  'Java',
  'DSA',
  'MERN Stack',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'OOP',
  'HR',
  'Behavioral',
  'Mixed',
];

export const EXPERIENCE_LEVELS = ['Internship / Fresher', 'Entry Level (0-1 yrs)', 'Junior (1-3 yrs)'];
export const INTERVIEW_DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Beginner', 'Intermediate', 'Advanced'];
export const VOICE_INTERVIEW_TYPES = ['Technical', 'HR', 'Project-based', 'Resume-based', 'Mixed'];
export const VOICE_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

const interviewSummarySchema = new mongoose.Schema(
  {
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    recommendation: { type: String, default: '' },
    technicalKnowledgeScore: { type: Number, default: null },
    communicationScore: { type: Number, default: null },
    completenessScore: { type: Number, default: null },
    strongestAnswers: { type: [String], default: [] },
    weakestAnswers: { type: [String], default: [] },
    incorrectOrIncomplete: { type: [String], default: [] },
    recommendedTopicsToRevise: { type: [String], default: [] },
    previousComparison: { type: String, default: '' },
    breakdown: {
      technicalAccuracy: { type: Number, default: 0 },
      explanationQuality: { type: Number, default: 0 },
      communicationClarity: { type: Number, default: 0 },
      completeness: { type: Number, default: 0 },
    },
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mode: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
      index: true,
    },
    jobRole: {
      type: String,
      required: true,
      trim: true,
    },
    targetCompany: {
      type: String,
      trim: true,
      default: '',
    },
    interviewType: {
      type: String,
      enum: [...VOICE_INTERVIEW_TYPES, 'Standard'],
      default: 'Standard',
    },
    durationMinutes: {
      type: Number,
      default: 15,
      min: 5,
      max: 60,
    },
    resumeAnalysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ResumeAnalysis',
      default: null,
    },
    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      default: 'Internship / Fresher',
    },
    difficulty: {
      type: String,
      required: true,
      enum: INTERVIEW_DIFFICULTIES,
    },
    category: {
      type: String,
      enum: INTERVIEW_CATEGORIES,
      default: 'Mixed',
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    totalQuestions: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
    },
    currentQuestionIndex: {
      type: Number,
      default: 1,
    },
    overallScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    summary: {
      type: interviewSummarySchema,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

interviewSessionSchema.index({ userId: 1, createdAt: -1 });
interviewSessionSchema.index({ userId: 1, mode: 1, status: 1, createdAt: -1 });

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;
