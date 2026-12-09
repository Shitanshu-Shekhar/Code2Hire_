import ResumeAnalysis from '../models/ResumeAnalysis.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { extractTextFromPdfBuffer } from '../services/pdfService.js';
import {
  analyzeResumeWithAI,
  generateQuestionsFromResumeWithAI,
} from '../services/aiService.js';
import { recordCodingActivity } from '../services/activityService.js';

export const analyzeResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF resume file.');
  }

  const { targetRole, jobDescription = '' } = req.body;
  const resumeText = await extractTextFromPdfBuffer(req.file.buffer);
  const analysisResult = await analyzeResumeWithAI({
    resumeText,
    targetRole: targetRole.trim(),
    jobDescription: jobDescription.trim(),
  });

  const saved = await ResumeAnalysis.create({
    userId: req.user._id,
    fileName: req.file.originalname,
    targetRole: targetRole.trim(),
    jobDescription: jobDescription.trim(),
    extractedTextPreview: resumeText.slice(0, 600),
    ...analysisResult,
  });

  await recordCodingActivity(req.user._id, 'resumeAnalysesCount', 1);

  res.status(201).json({
    success: true,
    message: 'Resume analysis completed.',
    data: { analysis: saved },
  });
});

export const listResumeAnalyses = asyncHandler(async (req, res) => {
  const analyses = await ResumeAnalysis.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(25)
    .lean();

  res.status(200).json({
    success: true,
    data: { analyses },
  });
});

export const getResumeAnalysis = asyncHandler(async (req, res) => {
  const analysis = await ResumeAnalysis.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).lean();

  if (!analysis) {
    throw new ApiError(404, 'Resume analysis report not found.');
  }

  res.status(200).json({
    success: true,
    data: { analysis },
  });
});

export const deleteResumeAnalysis = asyncHandler(async (req, res) => {
  const deleted = await ResumeAnalysis.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Resume analysis report not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Resume analysis deleted.',
  });
});

export const generateResumeQuestions = asyncHandler(async (req, res) => {
  const analysis = await ResumeAnalysis.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!analysis) {
    throw new ApiError(404, 'Resume analysis report not found.');
  }

  const generatedQuestions = await generateQuestionsFromResumeWithAI({
    resumeAnalysis: analysis,
  });

  analysis.generatedQuestions = generatedQuestions;
  await analysis.save();

  res.status(200).json({
    success: true,
    message: 'Personalized resume interview questions generated.',
    data: { analysis },
  });
});
