import mongoose from 'mongoose';

const technicalConceptSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    sourceType: {
      type: String,
      enum: ['verified', 'community'],
      default: 'community',
    },
  },
  { _id: false }
);

const companyDsaQuestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    url: { type: String, required: true, trim: true },
    sourceType: {
      type: String,
      enum: ['verified', 'community'],
      default: 'community',
    },
  },
  { _id: false }
);

const checklistItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    overview: {
      type: String,
      required: true,
    },
    roleFocus: {
      type: String,
      required: true,
    },
    officialCareersUrl: {
      type: String,
      default: '',
    },
    verificationNote: {
      type: String,
      required: true,
    },
    interviewTopics: {
      type: [String],
      default: [],
    },
    technicalConcepts: {
      type: [technicalConceptSchema],
      default: [],
    },
    dsaQuestions: {
      type: [companyDsaQuestionSchema],
      default: [],
    },
    checklistItems: {
      type: [checklistItemSchema],
      default: [],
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

const Company = mongoose.model('Company', companySchema);
export default Company;
