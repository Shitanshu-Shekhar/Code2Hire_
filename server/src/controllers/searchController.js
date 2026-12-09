import DSAQuestion from '../models/DSAQuestion.js';
import Company from '../models/Company.js';
import Bookmark from '../models/Bookmark.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const globalSearch = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const q = String(req.query.q || '').trim();

  if (!q) {
    const [companies, bookmarks] = await Promise.all([
      Company.find().select('name slug roleFocus').sort({ order: 1 }).limit(5).lean(),
      Bookmark.find({ userId })
        .populate('questionId', 'title topic difficulty problemUrl')
        .populate('companyId', 'name slug roleFocus')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        questions: [],
        companies,
        bookmarks,
      },
    });
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  const [questions, companies, allBookmarks] = await Promise.all([
    DSAQuestion.find({
      $or: [{ title: regex }, { topic: regex }, { companyTags: regex }],
    })
      .select('title topic difficulty platform problemUrl')
      .sort({ order: 1 })
      .limit(6)
      .lean(),
    Company.find({
      $or: [{ name: regex }, { roleFocus: regex }, { interviewTopics: regex }],
    })
      .select('name slug roleFocus')
      .sort({ order: 1 })
      .limit(5)
      .lean(),
    Bookmark.find({ userId })
      .populate('questionId', 'title topic difficulty problemUrl')
      .populate('companyId', 'name slug roleFocus')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const matchingBookmarks = allBookmarks
    .filter((bm) => {
      const label = bm.questionId?.title || bm.companyId?.name || '';
      const meta = bm.questionId?.topic || bm.companyId?.roleFocus || '';
      return regex.test(label) || regex.test(meta);
    })
    .slice(0, 5);

  res.status(200).json({
    success: true,
    data: {
      questions,
      companies,
      bookmarks: matchingBookmarks,
    },
  });
});
