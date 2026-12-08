import mongoose from 'mongoose';

export const DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stack',
  'Queue',
  'Binary Trees',
  'BST',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Recursion',
  'Hashing',
  'Sliding Window',
  'Two Pointers',
  'Heap',
];

export const DSA_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const dsaQuestionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      enum: DSA_TOPICS,
      index: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: DSA_DIFFICULTIES,
      index: true,
    },
    platform: {
      type: String,
      required: true,
      enum: ['LeetCode', 'GeeksforGeeks', 'CodeStudio', 'InterviewBit'],
      default: 'LeetCode',
    },
    problemUrl: {
      type: String,
      required: true,
      trim: true,
    },
    companyTags: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

dsaQuestionSchema.index({ topic: 1, difficulty: 1, order: 1 });
dsaQuestionSchema.index({ title: 'text', topic: 'text', companyTags: 'text' });

const DSAQuestion = mongoose.model('DSAQuestion', dsaQuestionSchema);
export default DSAQuestion;
