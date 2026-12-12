import mongoose from 'mongoose';

const courseProgressItemSchema = new mongoose.Schema(
  {
    resourceId: {
      type: String,
      required: true,
      trim: true,
    },
    completedModules: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    lastModuleTitle: {
      type: String,
      trim: true,
      default: '',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const learningProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    questionRevisions: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'DSAQuestion',
      default: [],
    },
    courseProgress: {
      type: [courseProgressItemSchema],
      default: [],
    },
    resourceBookmarks: {
      type: [String],
      default: [],
    },
    lastActivity: {
      itemType: {
        type: String,
        enum: ['course', 'sheet'],
        default: undefined,
      },
      itemId: {
        type: String,
        default: '',
      },
      title: {
        type: String,
        default: '',
      },
      subtitle: {
        type: String,
        default: '',
      },
      url: {
        type: String,
        default: '',
      },
      updatedAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const LearningProgress = mongoose.model('LearningProgress', learningProgressSchema);
