import User from '../models/User.js';
import DSAQuestion, { DSA_TOPICS } from '../models/DSAQuestion.js';
import UserProgress from '../models/UserProgress.js';
import Company from '../models/Company.js';
import CompanyProgress from '../models/CompanyProgress.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import InterviewSession from '../models/InterviewSession.js';
import PlacementReadiness from '../models/PlacementReadiness.js';
import { generateReadinessGuidanceWithAI } from './aiService.js';

export async function computeLiveReadinessMetrics(userId, targetCompany = '', jobRole = 'Software Engineer') {
  const [user, allQuestions, solvedRows, companies, companyProgressRows, latestResume, completedInterviews] =
    await Promise.all([
      User.findById(userId).lean(),
      DSAQuestion.find().select('topic difficulty').lean(),
      UserProgress.find({ userId, status: 'solved' })
        .populate('questionId', 'topic difficulty')
        .lean(),
      Company.find().lean(),
      CompanyProgress.find({ userId }).lean(),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      InterviewSession.find({ userId, status: 'completed' }).sort({ completedAt: -1 }).lean(),
    ]);

  let easySolved = 0;
  let mediumSolved = 0;
  let hardSolved = 0;
  let weightedSolved = 0;
  let weightedCatalog = 0;

  const topicStats = new Map(DSA_TOPICS.map((t) => [t, { topic: t, solved: 0, total: 0 }]));

  for (const q of allQuestions) {
    const w = q.difficulty === 'Hard' ? 3 : q.difficulty === 'Medium' ? 2 : 1;
    weightedCatalog += w;
    const bucket = topicStats.get(q.topic);
    if (bucket) bucket.total += 1;
  }

  for (const row of solvedRows) {
    const q = row.questionId;
    if (!q) continue;
    if (q.difficulty === 'Easy') {
      easySolved += 1;
      weightedSolved += 1;
    } else if (q.difficulty === 'Medium') {
      mediumSolved += 1;
      weightedSolved += 2;
    } else if (q.difficulty === 'Hard') {
      hardSolved += 1;
      weightedSolved += 3;
    }
    const bucket = topicStats.get(q.topic);
    if (bucket) bucket.solved += 1;
  }

  const totalDsaSolved = easySolved + mediumSolved + hardSolved;
  const totalDsaCatalog = allQuestions.length;

  // Find target company checklist % if matched
  let companyChecklistPercent = null;
  if (targetCompany) {
    const matchedCompany = companies.find(
      (c) => c.name.toLowerCase() === targetCompany.trim().toLowerCase()
    );
    if (matchedCompany) {
      const cp = companyProgressRows.find(
        (p) => p.companyId.toString() === matchedCompany._id.toString()
      );
      const validIds = new Set(matchedCompany.checklistItems.map((i) => i.id));
      const doneCount = (cp?.completedChecklistIds || []).filter((id) => validIds.has(id)).length;
      companyChecklistPercent =
        matchedCompany.checklistItems.length > 0
          ? Math.round((doneCount / matchedCompany.checklistItems.length) * 100)
          : 0;
    }
  }

  // DSA Score (0-100): weighted difficulty progress (target benchmark = 50% of weighted catalog = 100% interview-ready DSA)
  const dsaBaseScore =
    weightedCatalog > 0
      ? Math.min(100, Math.round((weightedSolved / (weightedCatalog * 0.5)) * 100))
      : 0;
  const dsaScore =
    companyChecklistPercent !== null
      ? Math.round(dsaBaseScore * 0.75 + companyChecklistPercent * 0.25)
      : dsaBaseScore;

  // Technical Skills Score: derived from completed interview technical scores (or null if none)
  const techScores = completedInterviews
    .map(
      (s) =>
        s.summary?.technicalKnowledgeScore ??
        s.summary?.breakdown?.technicalAccuracy ??
        s.overallScore
    )
    .filter((v) => typeof v === 'number');

  const technicalAssessed = techScores.length > 0;
  const technicalSkillsScore = technicalAssessed
    ? Math.round(techScores.reduce((a, b) => a + b, 0) / techScores.length)
    : null;

  // Resume Score: latest ResumeAnalysis compatibilityScore (or null if none)
  const resumeAssessed = Boolean(latestResume);
  const resumeScore = resumeAssessed ? latestResume.compatibilityScore : null;

  // Communication Score: derived from completed interview communication scores (or null if none)
  const commScores = completedInterviews
    .map(
      (s) =>
        s.summary?.communicationScore ??
        s.summary?.breakdown?.communicationClarity ??
        null
    )
    .filter((v) => typeof v === 'number');

  const communicationAssessed = commScores.length > 0;
  const communicationScore = communicationAssessed
    ? Math.round(commScores.reduce((a, b) => a + b, 0) / commScores.length)
    : null;

  // Overall weighted readiness: DSA 35%, Technical 25%, Resume 20%, Communication 20%
  // Unassessed pillars count as 0 toward total placement readiness while clearly flagged in assessmentCoverage
  const overallReadinessScore = Math.round(
    dsaScore * 0.35 +
      (technicalSkillsScore ?? 0) * 0.25 +
      (resumeScore ?? 0) * 0.2 +
      (communicationScore ?? 0) * 0.2
  );

  // Weak topics = topics with lowest completion percentage
  const weakTopics = Array.from(topicStats.values())
    .filter((t) => t.total > 0 && t.solved < t.total)
    .sort((a, b) => a.solved / a.total - b.solved / b.total)
    .slice(0, 5)
    .map((t) => `${t.topic} (${t.solved}/${t.total})`);

  const missingSkills = latestResume?.missingSkills || [];

  const avgInterviewScore =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce((acc, s) => acc + (s.overallScore || 0), 0) /
            completedInterviews.length
        )
      : null;

  const calculationMethodology =
    'Overall Readiness = 35% DSA Score (difficulty-weighted Easy×1, Medium×2, Hard×3 + company checklist) + 25% Technical Interview Score + 20% AI Resume Estimate + 20% Interview Communication Score. Unassessed modules contribute 0% until completed and are labeled "Not Assessed Yet".';

  return {
    targetCompany: targetCompany || 'General Software Engineering',
    jobRole: jobRole || user?.targetRole || 'Software Engineer',
    overallReadinessScore,
    scores: {
      dsaScore,
      technicalSkillsScore,
      resumeScore,
      communicationScore,
    },
    assessmentCoverage: {
      dsaAssessed: true,
      technicalAssessed,
      resumeAssessed,
      communicationAssessed,
    },
    calculationMethodology,
    metricsSnapshot: {
      totalDsaSolved,
      totalDsaCatalog,
      easySolved,
      mediumSolved,
      hardSolved,
      companyChecklistPercent,
      latestResumeScore: resumeScore,
      completedInterviewsCount: completedInterviews.length,
      avgInterviewScore,
    },
    weakTopics,
    missingSkills,
    userSkills: user?.technicalSkills || [],
  };
}

export async function generateAndSaveReadinessReport(userId, { targetCompany, jobRole }) {
  const computed = await computeLiveReadinessMetrics(userId, targetCompany, jobRole);
  const aiGuidance = await generateReadinessGuidanceWithAI(computed);

  const saved = await PlacementReadiness.create({
    userId,
    targetCompany: computed.targetCompany,
    jobRole: computed.jobRole,
    overallReadinessScore: computed.overallReadinessScore,
    scores: computed.scores,
    assessmentCoverage: computed.assessmentCoverage,
    calculationMethodology: computed.calculationMethodology,
    metricsSnapshot: computed.metricsSnapshot,
    weakTopics: computed.weakTopics,
    missingSkills: computed.missingSkills,
    ...aiGuidance,
  });

  return saved;
}
