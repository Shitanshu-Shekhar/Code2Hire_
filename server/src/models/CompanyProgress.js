import mongoose from 'mongoose';

const companyProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    completedChecklistIds: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [4000, 'Notes cannot exceed 4000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

companyProgressSchema.index({ userId: 1, companyId: 1 }, { unique: true });

const CompanyProgress = mongoose.model('CompanyProgress', companyProgressSchema);
export default CompanyProgress;
