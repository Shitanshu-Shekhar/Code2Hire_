import mongoose from 'mongoose';

const weakBulletSchema = new mongoose.Schema(
  {
    original: { type: String, required: true },
    reason: { type: String, required: true },
    suggestion: { type: String, required: true },
  },
  { _id: false }
);

const resumeProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    techStack: { type: [String], default: [] },
    summary: { type: String, default: '' },
  },
  { _id: false }
);

const resumeQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    focusTopic: { type: String, default: '' },
    reason: { type: String, default: '' },
  },
  { _id: false }
);

const generatedQuestionsSchema = new mongoose.Schema(
  {
    projectBased: { type: [resumeQuestionSchema], default: [] },
    technical: { type: [resumeQuestionSchema], default: [] },
    programming: { type: [resumeQuestionSchema], default: [] },
    hr: { type: [resumeQuestionSchema], default: [] },
  },
  { _id: false }
);

const resumeAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      trim: true,
      default: '',
    },
    extractedTextPreview: {
      type: String,
      default: '',
    },
    compatibilityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    scoreDisclaimer: {
      type: String,
      default:
        'AI-generated resume compatibility estimate based on the extracted text and target role. Not an official employer ATS score.',
    },
    skillsDetected: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    projects: {
      type: [resumeProjectSchema],
      default: [],
    },
    experienceHighlights: {
      type: [String],
      default: [],
    },
    achievements: {
      type: [String],
      default: [],
    },
    keyTopics: {
      type: [String],
      default: [],
    },
    generatedQuestions: {
      type: generatedQuestionsSchema,
      default: () => ({
        projectBased: [],
        technical: [],
        programming: [],
        hr: [],
      }),
    },
    projectFeedback: {
      type: [String],
      default: [],
    },
    experienceFeedback: {
      type: [String],
      default: [],
    },
    educationFeedback: {
      type: [String],
      default: [],
    },
    weakBulletPoints: {
      type: [weakBulletSchema],
      default: [],
    },
    recommendations: {
      type: [String],
      default: [],
    },
    targetJobImprovements: {
      type: [String],
      default: [],
    },
    modelUsed: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });

const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
export default ResumeAnalysis;
