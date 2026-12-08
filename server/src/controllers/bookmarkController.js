import Bookmark from '../models/Bookmark.js';
import DSAQuestion from '../models/DSAQuestion.js';
import Company from '../models/Company.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ userId: req.user._id })
    .populate('questionId', 'title topic difficulty platform problemUrl')
    .populate('companyId', 'name slug roleFocus')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: { bookmarks },
  });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { itemType, itemId, note = '' } = req.body;

  if (itemType === 'question') {
    const question = await DSAQuestion.findById(itemId);
    if (!question) throw new ApiError(404, 'DSA question not found.');

    const existing = await Bookmark.findOne({ userId, questionId: itemId });
    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({
        success: true,
        message: 'Bookmark removed.',
        data: { bookmarked: false },
      });
    }

    const created = await Bookmark.create({
      userId,
      itemType: 'question',
      questionId: itemId,
      note: note.trim(),
    });
    return res.status(201).json({
      success: true,
      message: 'Question bookmarked.',
      data: { bookmarked: true, bookmark: created },
    });
  }

  const company = await Company.findById(itemId);
  if (!company) throw new ApiError(404, 'Company not found.');

  const existing = await Bookmark.findOne({ userId, companyId: itemId });
  if (existing) {
    await existing.deleteOne();
    return res.status(200).json({
      success: true,
      message: 'Bookmark removed.',
      data: { bookmarked: false },
    });
  }

  const created = await Bookmark.create({
    userId,
    itemType: 'company',
    companyId: itemId,
    note: note.trim(),
  });
  return res.status(201).json({
    success: true,
    message: 'Company bookmarked.',
    data: { bookmarked: true, bookmark: created },
  });
});

export const deleteBookmark = asyncHandler(async (req, res) => {
  const deleted = await Bookmark.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Bookmark not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Bookmark deleted.',
  });
});
