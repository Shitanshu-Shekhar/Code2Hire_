import mongoose from 'mongoose';

const platformProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    leetcodeUsername: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    codeforcesHandle: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    leetcodeStatus: {
      type: String,
      enum: ['disconnected', 'connected', 'error'],
      default: 'disconnected',
    },
    codeforcesStatus: {
      type: String,
      enum: ['disconnected', 'connected', 'error'],
      default: 'disconnected',
    },
    leetcodeError: {
      type: String,
      default: '',
    },
    codeforcesError: {
      type: String,
      default: '',
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
    leetcodeLastSyncedAt: {
      type: Date,
      default: null,
    },
    codeforcesLastSyncedAt: {
      type: Date,
      default: null,
    },
    leetcodeData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    codeforcesData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    insightsCache: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const PlatformProfile = mongoose.model('PlatformProfile', platformProfileSchema);
