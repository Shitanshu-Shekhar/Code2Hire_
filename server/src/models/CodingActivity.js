import mongoose from 'mongoose';

const codingActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    questionsSolvedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    interviewsCompletedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    resumeAnalysesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalActions: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

codingActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

const CodingActivity = mongoose.model('CodingActivity', codingActivitySchema);
export default CodingActivity;
