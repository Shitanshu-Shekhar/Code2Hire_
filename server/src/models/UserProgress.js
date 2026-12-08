import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DSAQuestion',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'solved'],
      default: 'pending',
    },
    solutionUrl: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [4000, 'Notes cannot exceed 4000 characters'],
      default: '',
    },
    solvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userProgressSchema.index({ userId: 1, questionId: 1 }, { unique: true });
userProgressSchema.index({ userId: 1, status: 1, solvedAt: -1 });

const UserProgress = mongoose.model('UserProgress', userProgressSchema);
export default UserProgress;
