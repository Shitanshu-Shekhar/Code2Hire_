import mongoose from 'mongoose';

const roadmapPhaseSchema = new mongoose.Schema(
  {
    phase: { type: String, required: true },
    title: { type: String, required: true },
    focusAreas: { type: [String], default: [] },
    targetOutcome: { type: String, default: '' },
  },
  { _id: false }
);

const dailyTaskSchema = new mongoose.Schema(
  {
    task: { type: String, required: true },
    category: { type: String, default: 'General' },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    estimatedMinutes: { type: Number, default: 30 },
  },
  { _id: false }
);

const placementReadinessSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetCompany: {
      type: String,
      trim: true,
      default: 'General Software Engineering',
    },
    jobRole: {
      type: String,
      required: true,
      trim: true,
    },
    overallReadinessScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    scores: {
      dsaScore: { type: Number, default: 0 },
      technicalSkillsScore: { type: Number, default: null },
      resumeScore: { type: Number, default: null },
      communicationScore: { type: Number, default: null },
    },
    assessmentCoverage: {
      dsaAssessed: { type: Boolean, default: true },
      technicalAssessed: { type: Boolean, default: false },
      resumeAssessed: { type: Boolean, default: false },
      communicationAssessed: { type: Boolean, default: false },
    },
    calculationMethodology: {
      type: String,
      required: true,
    },
    metricsSnapshot: {
      totalDsaSolved: { type: Number, default: 0 },
      totalDsaCatalog: { type: Number, default: 0 },
      easySolved: { type: Number, default: 0 },
      mediumSolved: { type: Number, default: 0 },
      hardSolved: { type: Number, default: 0 },
      companyChecklistPercent: { type: Number, default: null },
      latestResumeScore: { type: Number, default: null },
      completedInterviewsCount: { type: Number, default: 0 },
      avgInterviewScore: { type: Number, default: null },
    },
    weakTopics: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    roadmap: { type: [roadmapPhaseSchema], default: [] },
    dailyTasks: { type: [dailyTaskSchema], default: [] },
    nextRecommendedAction: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

placementReadinessSchema.index({ userId: 1, createdAt: -1 });

const PlacementReadiness = mongoose.model('PlacementReadiness', placementReadinessSchema);
export default PlacementReadiness;
