import { asyncHandler } from '../utils/asyncHandler.js';
import {
  connectPlatformsForUser,
  disconnectPlatformForUser,
  getContestsHistoryForUser,
  getInsightsForUser,
  getOverviewForUser,
  getPlatformDetail,
  syncPlatformsForUser,
  verifyPlatformUsername,
} from '../services/platformService.js';

export const verifyPlatform = asyncHandler(async (req, res) => {
  const result = await verifyPlatformUsername(req.body);
  res.status(200).json({ success: true, data: result });
});

export const connectPlatforms = asyncHandler(async (req, res) => {
  await connectPlatformsForUser(req.user._id, req.body);
  const overview = await getOverviewForUser(req.user._id, '30d');
  res.status(200).json({ success: true, data: overview });
});

export const getLeetCodeProfile = asyncHandler(async (req, res) => {
  const detail = await getPlatformDetail(req.user._id, 'leetcode');
  res.status(200).json({ success: true, data: detail });
});

export const getCodeforcesProfile = asyncHandler(async (req, res) => {
  const detail = await getPlatformDetail(req.user._id, 'codeforces');
  res.status(200).json({ success: true, data: detail });
});

export const getPlatformsOverview = asyncHandler(async (req, res) => {
  const range = req.query.range || '30d';
  const overview = await getOverviewForUser(req.user._id, range);
  res.status(200).json({ success: true, data: overview });
});

export const getPlatformsContests = asyncHandler(async (req, res) => {
  const platform = req.query.platform || 'all';
  const contests = await getContestsHistoryForUser(req.user._id, platform);
  res.status(200).json({ success: true, data: contests });
});

export const syncPlatforms = asyncHandler(async (req, res) => {
  const platform = req.body.platform || 'all';
  const { results } = await syncPlatformsForUser(req.user._id, { platform, force: true });
  const overview = await getOverviewForUser(req.user._id, '30d');
  res.status(200).json({
    success: true,
    data: {
      ...overview,
      syncResults: results,
    },
  });
});

export const getPlatformInsights = asyncHandler(async (req, res) => {
  const refreshAI = Boolean(req.body?.refreshAI);
  const insights = await getInsightsForUser(req.user._id, { refreshAI });
  res.status(200).json({ success: true, data: insights });
});

export const disconnectPlatform = asyncHandler(async (req, res) => {
  await disconnectPlatformForUser(req.user._id, req.params.platform);
  const overview = await getOverviewForUser(req.user._id, '30d');
  res.status(200).json({ success: true, data: overview });
});
