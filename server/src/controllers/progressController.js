import DSAQuestion from '../models/DSAQuestion.js';
import UserProgress from '../models/UserProgress.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordCodingActivity } from '../services/activityService.js';

export const upsertQuestionProgress = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { questionId } = req.params;
  const { status, solutionUrl, notes } = req.body;

  const question = await DSAQuestion.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'DSA question not found.');
  }

  const existing = await UserProgress.findOne({ userId, questionId });
  const nextStatus = status || existing?.status || 'pending';
  const wasSolved = existing?.status === 'solved';

  const updateFields = {
    status: nextStatus,
  };

  if (solutionUrl !== undefined) {
    updateFields.solutionUrl = solutionUrl.trim();
  }
  if (notes !== undefined) {
    updateFields.notes = notes;
  }

  if (nextStatus === 'solved') {
    updateFields.solvedAt = existing?.solvedAt || new Date();
  } else if (status === 'pending') {
    updateFields.solvedAt = null;
  }

  const progress = await UserProgress.findOneAndUpdate(
    { userId, questionId },
    { $set: updateFields },
    { upsert: true, new: true, runValidators: true }
  );

  // Only increment daily solved activity when transitioning from pending/new -> solved
  if (!wasSolved && nextStatus === 'solved') {
    await recordCodingActivity(userId, 'questionsSolvedCount', 1);
  }

  res.status(200).json({
    success: true,
    message: 'Question progress updated.',
    data: {
      progress: {
        questionId: progress.questionId,
        status: progress.status,
        solutionUrl: progress.solutionUrl,
        notes: progress.notes,
        solvedAt: progress.solvedAt,
      },
    },
  });
});
