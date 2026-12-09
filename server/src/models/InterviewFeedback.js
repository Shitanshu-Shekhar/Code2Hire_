import mongoose from 'mongoose';

const interviewFeedbackSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      required: true,
      index: true,
    },
    answerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewAnswer',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    technicalCorrectness: { type: Number, min: 0, max: 10, default: 0 },
    conceptClarity: { type: Number, min: 0, max: 10, default: 0 },
    relevance: { type: Number, min: 0, max: 10, default: 0 },
    communicationClarity: { type: Number, min: 0, max: 10, default: 0 },
    answerStructure: { type: Number, min: 0, max: 10, default: 0 },
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    explanation: { type: String, default: '' },
    missingTechnicalPoints: { type: [String], default: [] },
    betterSampleAnswer: { type: String, default: '' },
    speechCharacteristicsNote: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

interviewFeedbackSchema.index({ sessionId: 1, questionNumber: 1 }, { unique: true });

const InterviewFeedback = mongoose.model('InterviewFeedback', interviewFeedbackSchema);
export default InterviewFeedback;
