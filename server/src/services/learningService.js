import {
  ALL_LEARNING_RESOURCES,
  COMPANY_EXTERNAL_REPOS,
  LEARNING_COURSES,
  LEARNING_RESOURCE_MAP,
} from '../data/learningCatalog.js';
import Bookmark from '../models/Bookmark.js';
import DSAQuestion, { DSA_TOPICS } from '../models/DSAQuestion.js';
import { LearningProgress } from '../models/LearningProgress.js';
import UserProgress from '../models/UserProgress.js';
import { ApiError } from '../utils/ApiError.js';
import { recordCodingActivity } from './activityService.js';

async function getOrCreateLearningDoc(userId) {
  let doc = await LearningProgress.findOne({ userId });
  if (!doc) {
    doc = await LearningProgress.create({ userId });
  }
  return doc;
}

function hydrateResource(resource, progressMap, bookmarkSet) {
  const saved = progressMap.get(resource.id);
  const totalModules = resource.modules?.length || 1;
  const completedModules = (saved?.completedModules || []).filter((m) =>
    resource.modules?.includes(m)
  );
  const status = saved?.status || 'not_started';
  const progressPercent =
    status === 'completed'
      ? 100
      : Math.min(100, Math.round((completedModules.length / totalModules) * 100));

  return {
    ...resource,
    totalModules,
    completedModules,
    completedCount: status === 'completed' ? totalModules : completedModules.length,
    progressPercent,
    status,
    lastModuleTitle: saved?.lastModuleTitle || '',
    updatedAt: saved?.updatedAt || null,
    isBookmarked: bookmarkSet.has(resource.id),
  };
}

export async function getLearningHubOverview(
  userId,
  { company = '', difficulty = '', topic = '', status = '', search = '' } = {}
) {
  const [learningDoc, allQuestions, userProgressRows, userBookmarks] = await Promise.all([
    getOrCreateLearningDoc(userId),
    DSAQuestion.find({}).sort({ order: 1, title: 1 }).lean(),
    UserProgress.find({ userId }).lean(),
    Bookmark.find({ userId, itemType: 'question' }).populate('questionId').lean(),
  ]);

  const solvedSet = new Set();
  for (const up of userProgressRows) {
    if (up.status === 'solved') {
      solvedSet.add(String(up.questionId));
    }
  }
  const revisionSet = new Set((learningDoc.questionRevisions || []).map((id) => String(id)));
  const bookmarkedQuestionSet = new Set(
    userBookmarks.map((b) => String(b.questionId?._id || b.questionId))
  );

  // Build effective company-wise sheet problem items
  const sheetItems = allQuestions.map((q) => {
    const qId = String(q._id);
    const effectiveStatus = solvedSet.has(qId)
      ? 'solved'
      : revisionSet.has(qId)
        ? 'revision'
        : 'unsolved';
    return {
      _id: qId,
      title: q.title,
      slug: q.slug,
      topic: q.topic,
      difficulty: q.difficulty,
      platform: q.platform,
      problemUrl: q.problemUrl,
      companyTags: q.companyTags || [],
      description: q.description,
      status: effectiveStatus,
      isBookmarked: bookmarkedQuestionSet.has(qId),
    };
  });

  // Aggregate company breakdown & topic progress cleanly from real DB records
  const companyMap = new Map();
  const topicMap = new Map(DSA_TOPICS.map((t) => [t, { topic: t, total: 0, solved: 0, revision: 0 }]));

  let totalSolved = 0;
  let totalRevision = 0;

  for (const item of sheetItems) {
    if (item.status === 'solved') totalSolved += 1;
    else if (item.status === 'revision') totalRevision += 1;

    const tStats = topicMap.get(item.topic);
    if (tStats) {
      tStats.total += 1;
      if (item.status === 'solved') tStats.solved += 1;
      if (item.status === 'revision') tStats.revision += 1;
    }

    for (const cName of item.companyTags) {
      if (!companyMap.has(cName)) {
        companyMap.set(cName, {
          name: cName,
          total: 0,
          solved: 0,
          revision: 0,
          unsolved: 0,
        });
      }
      const cStats = companyMap.get(cName);
      cStats.total += 1;
      if (item.status === 'solved') cStats.solved += 1;
      else if (item.status === 'revision') cStats.revision += 1;
      else cStats.unsolved += 1;
    }
  }

  const companiesSummary = Array.from(companyMap.values())
    .map((c) => ({
      ...c,
      progressPercent: c.total > 0 ? Math.round((c.solved / c.total) * 100) : 0,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const topicProgress = Array.from(topicMap.values()).map((t) => ({
    ...t,
    progressPercent: t.total > 0 ? Math.round((t.solved / t.total) * 100) : 0,
  }));

  // Apply filters to question list
  const searchLower = search.trim().toLowerCase();
  const filteredQuestions = sheetItems.filter((q) => {
    if (company && !(q.companyTags || []).includes(company)) return false;
    if (difficulty && q.difficulty !== difficulty) return false;
    if (topic && q.topic !== topic) return false;
    if (status && q.status !== status) return false;
    if (searchLower) {
      const matches =
        q.title.toLowerCase().includes(searchLower) ||
        q.topic.toLowerCase().includes(searchLower) ||
        q.companyTags.some((tag) => tag.toLowerCase().includes(searchLower));
      if (!matches) return false;
    }
    return true;
  });

  // Hydrate all curated video courses & external sheet repos
  const progressMap = new Map(
    (learningDoc.courseProgress || []).map((c) => [c.resourceId, c])
  );
  const resourceBookmarkSet = new Set(learningDoc.resourceBookmarks || []);

  const externalRepos = COMPANY_EXTERNAL_REPOS.map((r) =>
    hydrateResource(r, progressMap, resourceBookmarkSet)
  );
  const courses = LEARNING_COURSES.map((r) =>
    hydrateResource(r, progressMap, resourceBookmarkSet)
  );

  const coursesCompleted = courses.filter((c) => c.status === 'completed').length;
  const coursesInProgress = courses.filter((c) => c.status === 'in_progress').length;
  const bookmarkedResources = [...externalRepos, ...courses].filter((r) => r.isBookmarked);
  const bookmarkedQuestions = sheetItems.filter((q) => q.isBookmarked);

  const totalCatalogQuestions = sheetItems.length;
  const overallSheetPercent =
    totalCatalogQuestions > 0 ? Math.round((totalSolved / totalCatalogQuestions) * 100) : 0;

  return {
    statistics: {
      totalSheetQuestions: totalCatalogQuestions,
      solvedSheetCount: totalSolved,
      revisionSheetCount: totalRevision,
      unsolvedSheetCount: Math.max(0, totalCatalogQuestions - totalSolved - totalRevision),
      overallSheetPercent,
      totalCourses: courses.length,
      coursesCompleted,
      coursesInProgress,
      bookmarkedResourcesCount: bookmarkedResources.length,
      bookmarkedQuestionsCount: bookmarkedQuestions.length,
    },
    continueLearning: learningDoc.lastActivity?.itemId ? learningDoc.lastActivity : null,
    companiesSummary,
    topicProgress,
    filtersMeta: {
      companies: companiesSummary.map((c) => c.name),
      topics: DSA_TOPICS,
      difficulties: ['Easy', 'Medium', 'Hard'],
    },
    sheetQuestions: filteredQuestions,
    externalRepositories: externalRepos,
    resources: {
      javaDsa: courses.filter((c) => c.category === 'dsa-video' && c.language === 'Java'),
      cppDsa: courses.filter((c) => c.category === 'dsa-video' && c.language === 'C++'),
      systemDesign: courses.filter((c) => c.category === 'system-design'),
      coreCs: courses.filter((c) => c.category === 'core-cs'),
    },
    bookmarks: {
      resources: bookmarkedResources,
      questions: bookmarkedQuestions,
    },
  };
}

export async function updateSheetQuestionStatus(userId, questionId, status) {
  const question = await DSAQuestion.findById(questionId).lean();
  if (!question) {
    throw new ApiError(404, 'DSA question not found.');
  }

  const learningDoc = await getOrCreateLearningDoc(userId);
  let existingProgress = await UserProgress.findOne({ userId, questionId });

  if (status === 'solved') {
    const newlySolved = !existingProgress || existingProgress.status !== 'solved';
    if (!existingProgress) {
      existingProgress = new UserProgress({ userId, questionId });
    }
    existingProgress.status = 'solved';
    existingProgress.solvedAt = existingProgress.solvedAt || new Date();
    await existingProgress.save();

    learningDoc.questionRevisions = (learningDoc.questionRevisions || []).filter(
      (id) => String(id) !== String(questionId)
    );

    if (newlySolved) {
      await recordCodingActivity(userId, { questionsSolvedDelta: 1 });
    }
  } else if (status === 'revision') {
    if (existingProgress && existingProgress.status === 'solved') {
      existingProgress.status = 'pending';
      existingProgress.solvedAt = null;
      await existingProgress.save();
    }
    const alreadyInRev = (learningDoc.questionRevisions || []).some(
      (id) => String(id) === String(questionId)
    );
    if (!alreadyInRev) {
      learningDoc.questionRevisions.push(question._id);
    }
  } else {
    // unsolved
    if (existingProgress) {
      existingProgress.status = 'pending';
      existingProgress.solvedAt = null;
      await existingProgress.save();
    }
    learningDoc.questionRevisions = (learningDoc.questionRevisions || []).filter(
      (id) => String(id) !== String(questionId)
    );
  }

  learningDoc.lastActivity = {
    itemType: 'sheet',
    itemId: String(question._id),
    title: question.title,
    subtitle: `${question.topic} · ${(question.companyTags || []).slice(0, 2).join(', ') || 'DSA Sheet'}`,
    url: question.problemUrl,
    updatedAt: new Date(),
  };

  await learningDoc.save();

  return {
    questionId: String(question._id),
    status,
  };
}

export async function toggleSheetQuestionBookmark(userId, questionId) {
  const question = await DSAQuestion.findById(questionId).lean();
  if (!question) {
    throw new ApiError(404, 'DSA question not found.');
  }

  const existing = await Bookmark.findOne({ userId, itemType: 'question', questionId });
  if (existing) {
    await Bookmark.deleteOne({ _id: existing._id });
    return { questionId: String(questionId), isBookmarked: false };
  }

  await Bookmark.create({ userId, itemType: 'question', questionId });
  return { questionId: String(questionId), isBookmarked: true };
}

export async function updateCourseResourceProgress(
  userId,
  resourceId,
  { completedModules, markComplete, lastModuleTitle }
) {
  const resource = LEARNING_RESOURCE_MAP.get(resourceId);
  if (!resource) {
    throw new ApiError(404, 'Learning resource not found.');
  }

  const learningDoc = await getOrCreateLearningDoc(userId);
  const allModules = resource.modules || [];

  let nextModules = [];
  let nextStatus = 'not_started';

  if (markComplete === true) {
    nextModules = [...allModules];
    nextStatus = 'completed';
  } else if (markComplete === false && !Array.isArray(completedModules)) {
    nextModules = [];
    nextStatus = 'not_started';
  } else if (Array.isArray(completedModules)) {
    nextModules = [...new Set(completedModules.filter((m) => allModules.includes(m)))];
    if (allModules.length > 0 && nextModules.length >= allModules.length) {
      nextStatus = 'completed';
    } else if (nextModules.length > 0) {
      nextStatus = 'in_progress';
    } else {
      nextStatus = 'not_started';
    }
  } else {
    throw new ApiError(400, 'Provide completedModules array or markComplete boolean.');
  }

  const existingIdx = (learningDoc.courseProgress || []).findIndex(
    (c) => c.resourceId === resourceId
  );
  const now = new Date();
  const resolvedLastModule =
    lastModuleTitle || nextModules[nextModules.length - 1] || resource.title;

  const entry = {
    resourceId,
    completedModules: nextModules,
    status: nextStatus,
    lastModuleTitle: resolvedLastModule,
    updatedAt: now,
  };

  if (existingIdx >= 0) {
    learningDoc.courseProgress[existingIdx] = entry;
  } else {
    learningDoc.courseProgress.push(entry);
  }

  learningDoc.lastActivity = {
    itemType: 'course',
    itemId: resource.id,
    title: resource.title,
    subtitle: resource.subject || resource.attribution,
    url: resource.url,
    updatedAt: now,
  };

  await learningDoc.save();
  return entry;
}

export async function toggleCourseResourceBookmark(userId, resourceId) {
  const resource = LEARNING_RESOURCE_MAP.get(resourceId);
  if (!resource) {
    throw new ApiError(404, 'Learning resource not found.');
  }

  const learningDoc = await getOrCreateLearningDoc(userId);
  const current = new Set(learningDoc.resourceBookmarks || []);
  let isBookmarked;

  if (current.has(resourceId)) {
    current.delete(resourceId);
    isBookmarked = false;
  } else {
    current.add(resourceId);
    isBookmarked = true;
  }

  learningDoc.resourceBookmarks = Array.from(current);
  await learningDoc.save();

  return { resourceId, isBookmarked };
}

export function getStaticCatalogCount() {
  return ALL_LEARNING_RESOURCES.length;
}
