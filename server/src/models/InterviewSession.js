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
];

export const EXPERIENCE_LEVELS = ['Internship / Fresher', 'Entry Level (0-1 yrs)', 'Junior (1-3 yrs)'];
export const INTERVIEW_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const interviewSummarySchema = new mongoose.Schema(
  {
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    recommendation: { type: String, default: '' },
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
    jobRole: {
      type: String,
      required: true,
      trim: true,
    },
    experienceLevel: {
      type: String,
      required: true,
      enum: EXPERIENCE_LEVELS,
    },
    difficulty: {
      type: String,
      required: true,
      enum: INTERVIEW_DIFFICULTIES,
    },
    category: {
      type: String,
      required: true,
      enum: INTERVIEW_CATEGORIES,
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

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;
