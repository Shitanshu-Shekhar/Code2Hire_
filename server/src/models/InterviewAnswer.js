import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema(
  {
    technicalAccuracy: { type: Number, min: 0, max: 10, default: 0 },
    explanationQuality: { type: Number, min: 0, max: 10, default: 0 },
    communicationClarity: { type: Number, min: 0, max: 10, default: 0 },
    completeness: { type: Number, min: 0, max: 10, default: 0 },
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    feedback: { type: String, default: '' },
    areasForImprovement: { type: [String], default: [] },
    idealAnswerOutline: { type: String, default: '' },
  },
  { _id: false }
);

const audioMetadataSchema = new mongoose.Schema(
  {
    fileKey: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    sizeBytes: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
  },
  { _id: false }
);

const interviewAnswerSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      required: true,
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewQuestion',
      default: null,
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
    questionText: {
      type: String,
      required: true,
    },
    expectedKeyPoints: {
      type: [String],
      default: [],
    },
    answerText: {
      type: String,
      default: '',
    },
    transcript: {
      type: String,
      default: '',
    },
    audioMetadata: {
      type: audioMetadataSchema,
      default: null,
    },
    evaluation: {
      type: evaluationSchema,
      default: null,
    },
    answeredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

interviewAnswerSchema.index({ sessionId: 1, questionNumber: 1 }, { unique: true });

const InterviewAnswer = mongoose.model('InterviewAnswer', interviewAnswerSchema);
export default InterviewAnswer;
