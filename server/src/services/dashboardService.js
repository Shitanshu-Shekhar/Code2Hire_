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
  const last14Dates = getLastNDates(14);

  const [
    allQuestions,
    solvedProgress,
    companies,
    companyProgressRows,
    allInterviews,
    allResumes,
    activityRows,
  ] = await Promise.all([
    DSAQuestion.find().lean(),
    UserProgress.find({ userId, status: 'solved' })
      .populate('questionId', 'title topic difficulty platform problemUrl')
      .sort({ solvedAt: -1 })
      .lean(),
    Company.find().sort({ order: 1 }).lean(),
    CompanyProgress.find({ userId }).lean(),
    InterviewSession.find({ userId }).sort({ createdAt: -1 }).lean(),
    ResumeAnalysis.find({ userId })
      .select('fileName targetRole compatibilityScore createdAt')
      .sort({ createdAt: -1 })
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

  // 14-day solved questions over time (daily + cumulative based on real solvedAt or CodingActivity)
  const first14WindowDate = last14Dates[0];
  let baselineSolvedBeforeWindow = activityRows
    .filter((a) => a.date < first14WindowDate)
    .reduce((sum, a) => sum + (a.questionsSolvedCount || 0), 0);

  const solvedOverTime = last14Dates.map((dateStr) => {
    const row = activityByDate.get(dateStr);
    const solvedToday = row?.questionsSolvedCount || 0;
    baselineSolvedBeforeWindow += solvedToday;
    const d = new Date(`${dateStr}T00:00:00Z`);
    return {
      date: dateStr,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      solved: solvedToday,
      cumulativeSolved: baselineSolvedBeforeWindow,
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

  const completedInterviews = allInterviews.filter((s) => s.status === 'completed');
  const inProgressInterview = allInterviews.find((s) => s.status === 'in_progress') || null;

  const topicBreakdown = Array.from(topicMap.values());
  const suggestedTopic =
    topicBreakdown.find((t) => t.solved < t.total) || topicBreakdown[0] || null;
  const nextCompanyTrack =
    companyProgress.find((c) => c.percent > 0 && c.percent < 100) || companyProgress[0] || null;

  const interviewPerformanceSeries = [...completedInterviews]
    .reverse()
    .slice(-10)
    .map((s, idx) => ({
      sessionId: s._id,
      label: `${s.category} #${idx + 1}`,
      category: s.category,
      score: s.overallScore ?? 0,
      date: new Date(s.completedAt || s.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    }));

  const resumeScoreSeries = [...allResumes]
    .reverse()
    .slice(-10)
    .map((r) => ({
      id: r._id,
      label: r.targetRole,
      fileName: r.fileName,
      score: r.compatibilityScore,
      date: new Date(r.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    }));

  return {
    stats: {
      totalSolved,
      totalQuestionsCatalog: totalCatalog,
      currentStreak,
      overallProgressPercent,
      completedInterviewsCount: completedInterviews.length,
      resumeAnalysesCount: allResumes.length,
    },
    difficultyDistribution,
    topicBreakdown,
    weeklyActivity,
    solvedOverTime,
    interviewPerformanceSeries,
    resumeScoreSeries,
    continueLearning: {
      inProgressInterview,
      nextCompanyTrack,
      suggestedTopic,
    },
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
    recentInterviews: allInterviews.slice(0, 5),
    recentResumes: allResumes.slice(0, 3),
    upcomingContests: upcomingContestsData.contests,
  };
}
