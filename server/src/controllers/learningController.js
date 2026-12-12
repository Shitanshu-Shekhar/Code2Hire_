import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getLearningHubOverview,
  toggleCourseResourceBookmark,
  toggleSheetQuestionBookmark,
  updateCourseResourceProgress,
  updateSheetQuestionStatus,
} from '../services/learningService.js';

export const getLearningOverview = asyncHandler(async (req, res) => {
  const { company = '', difficulty = '', topic = '', status = '', search = '' } = req.query;
  const data = await getLearningHubOverview(req.user._id, {
    company,
    difficulty,
    topic,
    status,
    search,
  });
  res.status(200).json({ success: true, data });
});

export const patchSheetQuestionStatus = asyncHandler(async (req, res) => {
  const updated = await updateSheetQuestionStatus(
    req.user._id,
    req.params.questionId,
    req.body.status
  );
  res.status(200).json({ success: true, data: updated });
});

export const toggleSheetQuestionBookmarkController = asyncHandler(async (req, res) => {
  const updated = await toggleSheetQuestionBookmark(req.user._id, req.params.questionId);
  res.status(200).json({ success: true, data: updated });
});

export const patchCourseProgress = asyncHandler(async (req, res) => {
  const updated = await updateCourseResourceProgress(
    req.user._id,
    req.params.resourceId,
    req.body
  );
  res.status(200).json({ success: true, data: updated });
});

export const toggleCourseBookmarkController = asyncHandler(async (req, res) => {
  const updated = await toggleCourseResourceBookmark(req.user._id, req.params.resourceId);
  res.status(200).json({ success: true, data: updated });
});
