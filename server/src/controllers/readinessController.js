import PlacementReadiness from '../models/PlacementReadiness.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  computeLiveReadinessMetrics,
  generateAndSaveReadinessReport,
} from '../services/readinessService.js';

export const getReadinessOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const targetCompany = String(req.query.targetCompany || '').trim();
  const jobRole = String(req.query.jobRole || req.user.targetRole || 'Software Engineer').trim();

  const [liveMetrics, history] = await Promise.all([
    computeLiveReadinessMetrics(userId, targetCompany, jobRole),
    PlacementReadiness.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      liveMetrics,
      latestReport: history[0] || null,
      history,
    },
  });
});

export const analyzeReadiness = asyncHandler(async (req, res) => {
  const { targetCompany = '', jobRole } = req.body;
  const report = await generateAndSaveReadinessReport(req.user._id, {
    targetCompany,
    jobRole,
  });

  res.status(201).json({
    success: true,
    message: 'Placement readiness assessment generated.',
    data: { report },
  });
});

export const deleteReadinessReport = asyncHandler(async (req, res) => {
  const deleted = await PlacementReadiness.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Readiness report not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Readiness report deleted.',
  });
});
