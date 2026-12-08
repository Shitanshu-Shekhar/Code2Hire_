import DSAQuestion, { DSA_TOPICS } from '../models/DSAQuestion.js';
import UserProgress from '../models/UserProgress.js';
import Company from '../models/Company.js';
import CompanyProgress from '../models/CompanyProgress.js';
import InterviewSession from '../models/InterviewSession.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import CodingActivity from '../models/CodingActivity.js';
import { computeCurrentStreak, getLastNDates } from '../utils/streak.js';
import { getUpcomingContests } from './contestService.js';
import env from '../config/env.js';

export async function getStudentDashboard(userId) {
  const last7Dates = getLastNDates(7);

  const [
    allQuestions,
    solvedProgress,
    companies,
    companyProgressRows,
    recentInterviews,
    recentResumes,
    activityRows,
  ] = await Promise.all([
    DSAQuestion.find().lean(),
    UserProgress.find({ userId, status: 'solved' })
      .populate('questionId', 'title topic difficulty platform problemUrl')
      .sort({ solvedAt: -1 })
      .lean(),
    Company.find().sort({ order: 1 }).lean(),
    CompanyProgress.find({ userId }).lean(),
    InterviewSession.find({ userId }).sort({ createdAt: -1 }).limit(5).lean(),
    ResumeAnalysis.find({ userId })
      .select('fileName targetRole compatibilityScore createdAt')
      .sort({ createdAt: -1 })
      .limit(3)
      .lean(),
    CodingActivity.find({ userId, totalActions: { $gt: 0 } }).lean(),
  ]);

  const difficultyDistribution = {
    Easy: { solved: 0, total: 0 },
    Medium: { solved: 0, total: 0 },
    Hard: { solved: 0, total: 0 },
  };

  const topicMap = new Map(DSA_TOPICS.map((t) => [t, { topic: t, solved: 0, total: 0 }]));

  for (const q of allQuestions) {
    if (difficultyDistribution[q.difficulty]) {
      difficultyDistribution[q.difficulty].total += 1;
    }
    const topicBucket = topicMap.get(q.topic);
    if (topicBucket) topicBucket.total += 1;
  }

  for (const prog of solvedProgress) {
    const q = prog.questionId;
    if (!q) continue;
    if (difficultyDistribution[q.difficulty]) {
      difficultyDistribution[q.difficulty].solved += 1;
    }
    const topicBucket = topicMap.get(q.topic);
    if (topicBucket) topicBucket.solved += 1;
  }

  const totalCatalog = allQuestions.length;
  const totalSolved = solvedProgress.filter((p) => Boolean(p.questionId)).length;

  const activeDateStrings = activityRows.map((a) => a.date);
  const currentStreak = computeCurrentStreak(activeDateStrings);

  const activityByDate = new Map(activityRows.map((a) => [a.date, a]));
  const weeklyActivity = last7Dates.map((dateStr) => {
    const row = activityByDate.get(dateStr);
    const d = new Date(`${dateStr}T00:00:00Z`);
    const label = d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
    return {
      date: dateStr,
      label,
      questionsSolved: row?.questionsSolvedCount || 0,
      interviewsCompleted: row?.interviewsCompletedCount || 0,
      resumeAnalyses: row?.resumeAnalysesCount || 0,
      totalActions: row?.totalActions || 0,
    };
  });

  const companyProgressMap = new Map(
    companyProgressRows.map((cp) => [cp.companyId.toString(), cp])
  );

  let totalChecklistItems = 0;
  let completedChecklistItems = 0;

  const companyProgress = companies.map((company) => {
    const prog = companyProgressMap.get(company._id.toString());
    const validIds = new Set(company.checklistItems.map((item) => item.id));
    const completedCount = (prog?.completedChecklistIds || []).filter((id) => validIds.has(id)).length;
    const totalCount = company.checklistItems.length;

    totalChecklistItems += totalCount;
    completedChecklistItems += completedCount;

    return {
      companyId: company._id,
      name: company.name,
      slug: company.slug,
      completedCount,
      totalChecklistCount: totalCount,
      percent: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
    };
  });

  // Overall progress combines DSA completion (60%) and Company checklist completion (40%)
  const dsaRatio = totalCatalog > 0 ? totalSolved / totalCatalog : 0;
  const companyRatio = totalChecklistItems > 0 ? completedChecklistItems / totalChecklistItems : 0;
  const overallProgressPercent = Math.round((dsaRatio * 0.6 + companyRatio * 0.4) * 100);

  let upcomingContestsData = { contests: [], sources: {} };
  if (env.nodeEnv !== 'test') {
    try {
      upcomingContestsData = await getUpcomingContests({ limit: 4 });
    } catch {
      upcomingContestsData = { contests: [], sources: {} };
    }
  }

  return {
    stats: {
      totalSolved,
      totalQuestionsCatalog: totalCatalog,
      currentStreak,
      overallProgressPercent,
      completedInterviewsCount: recentInterviews.filter((s) => s.status === 'completed').length,
      resumeAnalysesCount: recentResumes.length,
    },
    difficultyDistribution,
    topicBreakdown: Array.from(topicMap.values()),
    weeklyActivity,
    recentlySolvedQuestions: solvedProgress
      .filter((p) => Boolean(p.questionId))
      .slice(0, 5)
      .map((p) => ({
        questionId: p.questionId._id,
        title: p.questionId.title,
        topic: p.questionId.topic,
        difficulty: p.questionId.difficulty,
        platform: p.questionId.platform,
        problemUrl: p.questionId.problemUrl,
        solvedAt: p.solvedAt,
      })),
    companyProgress,
    recentInterviews,
    recentResumes,
    upcomingContests: upcomingContestsData.contests,
  };
}
