import mongoose from 'mongoose';

const interviewQuestionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      required: true,
      index: true,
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
    categoryTag: {
      type: String,
      trim: true,
      default: 'Technical',
    },
    questionText: {
      type: String,
      required: true,
    },
    expectedKeyPoints: {
      type: [String],
      default: [],
    },
    isFollowUp: {
      type: Boolean,
      default: false,
    },
    adaptiveReason: {
      type: String,
      default: '',
    },
    sourceResumeTopics: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

interviewQuestionSchema.index({ sessionId: 1, questionNumber: 1 }, { unique: true });

const InterviewQuestion = mongoose.model('InterviewQuestion', interviewQuestionSchema);
export default InterviewQuestion;
