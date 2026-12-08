import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemType: {
      type: String,
      enum: ['question', 'company'],
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DSAQuestion',
      default: null,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Bookmark note cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

bookmarkSchema.index({ userId: 1, itemType: 1, createdAt: -1 });
bookmarkSchema.index(
  { userId: 1, questionId: 1 },
  { unique: true, partialFilterExpression: { questionId: { $type: 'objectId' } } }
);
bookmarkSchema.index(
  { userId: 1, companyId: 1 },
  { unique: true, partialFilterExpression: { companyId: { $type: 'objectId' } } }
);

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);
export default Bookmark;
