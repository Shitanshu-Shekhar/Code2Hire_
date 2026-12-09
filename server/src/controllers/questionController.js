import DSAQuestion, { DSA_DIFFICULTIES, DSA_TOPICS } from '../models/DSAQuestion.js';
import UserProgress from '../models/UserProgress.js';
import Bookmark from '../models/Bookmark.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getQuestions = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const {
    search = '',
    topic = '',
    difficulty = '',
    company = '',
    status = '',
    page = 1,
    limit = 20,
  } = req.query;

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const query = {};
  if (topic && DSA_TOPICS.includes(topic)) {
    query.topic = topic;
  }
  if (difficulty && DSA_DIFFICULTIES.includes(difficulty)) {
    query.difficulty = difficulty;
  }
  if (company.trim()) {
    query.companyTags = company.trim();
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { topic: regex }, { companyTags: regex }];
  }

  const [allCatalogQuestions, allMatchingQuestions, userProgressRows, userBookmarks] = await Promise.all([
    DSAQuestion.find().select('_id topic companyTags').lean(),
    DSAQuestion.find(query).sort({ order: 1, createdAt: 1 }).lean(),
    UserProgress.find({ userId }).lean(),
    Bookmark.find({ userId, itemType: 'question' }).lean(),
  ]);

  const companySet = new Set();
  for (const catQ of allCatalogQuestions) {
    for (const tag of catQ.companyTags || []) {
      companySet.add(tag);
    }
  }

  const progressMap = new Map(userProgressRows.map((p) => [p.questionId.toString(), p]));
  const bookmarkSet = new Set(userBookmarks.map((b) => b.questionId?.toString()).filter(Boolean));

  const topicStatsMap = new Map(DSA_TOPICS.map((t) => [t, { topic: t, total: 0, solved: 0 }]));
  for (const catQ of allCatalogQuestions) {
    const bucket = topicStatsMap.get(catQ.topic);
    if (!bucket) continue;
    bucket.total += 1;
    if (progressMap.get(catQ._id.toString())?.status === 'solved') {
      bucket.solved += 1;
    }
  }

  let enriched = allMatchingQuestions.map((q) => {
    const prog = progressMap.get(q._id.toString());
    return {
      ...q,
      status: prog?.status || 'pending',
      solutionUrl: prog?.solutionUrl || '',
      notes: prog?.notes || '',
      solvedAt: prog?.solvedAt || null,
      isBookmarked: bookmarkSet.has(q._id.toString()),
    };
  });

  if (status === 'solved' || status === 'pending') {
    enriched = enriched.filter((item) => item.status === status);
  }

  const total = enriched.length;
  const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
  const startIndex = (parsedPage - 1) * parsedLimit;
  const paginated = enriched.slice(startIndex, startIndex + parsedLimit);

  // Overall stats across entire catalog for the student
  const totalCatalog = await DSAQuestion.countDocuments();
  const solvedCount = userProgressRows.filter((p) => p.status === 'solved').length;

  res.status(200).json({
    success: true,
    data: {
      questions: paginated,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        totalPages,
      },
      summary: {
        totalCatalog,
        solvedCount,
        pendingCount: Math.max(0, totalCatalog - solvedCount),
      },
      filters: {
        topics: DSA_TOPICS,
        difficulties: DSA_DIFFICULTIES,
        companies: Array.from(companySet).sort(),
      },
      topicStats: Array.from(topicStatsMap.values()),
    },
  });
});
