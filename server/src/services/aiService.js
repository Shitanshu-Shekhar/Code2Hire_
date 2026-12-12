import { GoogleGenAI } from '@google/genai';
import env from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let customJsonGenerator = null;
let customAudioTranscriber = null;

export function setAiJsonGeneratorForTesting(fn) {
  customJsonGenerator = fn;
}

export function setAiAudioTranscriberForTesting(fn) {
  customAudioTranscriber = fn;
}

function getGeminiClient() {
  if (!env.geminiApiKey || env.geminiApiKey === 'your_gemini_api_key_here') {
    throw new ApiError(
      503,
      'Gemini AI is not configured on the server. Set GEMINI_API_KEY in server/.env to enable AI features.'
    );
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new ApiError(502, 'AI service returned an empty response.');
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new ApiError(502, 'AI service returned malformed JSON. Please retry.');
  }
}

async function generateStructuredJson(prompt) {
  if (customJsonGenerator) {
    return customJsonGenerator(prompt);
  }

  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const text = response?.text;
    return parseJsonResponse(text);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const status = err?.status === 429 ? 429 : 502;
    const msg =
      status === 429
        ? 'AI provider rate limit reached. Please wait a moment and try again.'
        : 'Failed to communicate with Gemini AI service. Please verify your API key and network connectivity.';
    throw new ApiError(status, msg);
  }
}

function clampScore(val, min = 0, max = 100) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function normalizeStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => String(item).trim()).filter(Boolean);
}

function normalizeResumeQuestions(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && item.question)
    .map((item) => ({
      question: String(item.question).trim(),
      focusTopic: String(item.focusTopic || '').trim(),
      reason: String(item.reason || '').trim(),
    }));
}

export async function analyzeResumeWithAI({ resumeText, targetRole, jobDescription }) {
  const truncatedResume = resumeText.slice(0, 14000);
  const truncatedJD = (jobDescription || '').slice(0, 5000);

  const prompt = `
You are a senior software engineering hiring manager and technical resume reviewer.
Analyze the candidate's resume text for the target job role${truncatedJD ? ' and job description' : ''}.

IMPORTANT RULES:
- Be objective, honest, and grounded strictly in the provided resume text. Do not invent skills, experience, or projects not present in the resume.
- Compatibility score (0-100) is an AI-generated resume compatibility estimate, NOT an official ATS score.
- Every interview question in generatedQuestions MUST reference specific projects, technologies, or experiences actually present in the candidate's resume. Do NOT generate generic unrelated questions.
- Return ONLY valid JSON matching this exact structure:
{
  "compatibilityScore": number (0 to 100),
  "skillsDetected": string[],
  "missingSkills": string[],
  "projects": [
    {
      "name": string,
      "techStack": string[],
      "summary": string
    }
  ],
  "experienceHighlights": string[],
  "achievements": string[],
  "keyTopics": string[] (4 to 8 core technical topics extracted from the resume),
  "generatedQuestions": {
    "projectBased": [{ "question": string, "focusTopic": string, "reason": string }],
    "technical": [{ "question": string, "focusTopic": string, "reason": string }],
    "programming": [{ "question": string, "focusTopic": string, "reason": string }],
    "hr": [{ "question": string, "focusTopic": string, "reason": string }]
  },
  "projectFeedback": string[],
  "experienceFeedback": string[],
  "educationFeedback": string[],
  "weakBulletPoints": [
    {
      "original": string,
      "reason": string,
      "suggestion": string
    }
  ],
  "recommendations": string[],
  "targetJobImprovements": string[]
}

TARGET JOB ROLE: ${targetRole}
${truncatedJD ? `JOB DESCRIPTION:\n${truncatedJD}\n` : ''}
RESUME TEXT:
${truncatedResume}
`.trim();

  const raw = await generateStructuredJson(prompt);

  return {
    compatibilityScore: clampScore(raw.compatibilityScore, 0, 100),
    skillsDetected: normalizeStringArray(raw.skillsDetected),
    missingSkills: normalizeStringArray(raw.missingSkills),
    projects: Array.isArray(raw.projects)
      ? raw.projects
          .filter((p) => p && p.name)
          .map((p) => ({
            name: String(p.name).trim(),
            techStack: normalizeStringArray(p.techStack),
            summary: String(p.summary || '').trim(),
          }))
      : [],
    experienceHighlights: normalizeStringArray(raw.experienceHighlights),
    achievements: normalizeStringArray(raw.achievements),
    keyTopics: normalizeStringArray(raw.keyTopics),
    generatedQuestions: {
      projectBased: normalizeResumeQuestions(raw.generatedQuestions?.projectBased),
      technical: normalizeResumeQuestions(raw.generatedQuestions?.technical),
      programming: normalizeResumeQuestions(raw.generatedQuestions?.programming),
      hr: normalizeResumeQuestions(raw.generatedQuestions?.hr),
    },
    projectFeedback: normalizeStringArray(raw.projectFeedback),
    experienceFeedback: normalizeStringArray(raw.experienceFeedback),
    educationFeedback: normalizeStringArray(raw.educationFeedback),
    weakBulletPoints: Array.isArray(raw.weakBulletPoints)
      ? raw.weakBulletPoints
          .filter((b) => b && b.original && b.suggestion)
          .map((b) => ({
            original: String(b.original).trim(),
            reason: String(b.reason || 'Lacks measurable impact or specific technical detail.').trim(),
            suggestion: String(b.suggestion).trim(),
          }))
      : [],
    recommendations: normalizeStringArray(raw.recommendations),
    targetJobImprovements: normalizeStringArray(raw.targetJobImprovements),
    modelUsed: env.geminiModel,
  };
}

export async function generateQuestionsFromResumeWithAI({ resumeAnalysis }) {
  const prompt = `
You are a senior technical interviewer preparing personalized interview questions strictly based on a candidate's analyzed resume.
Do NOT ask generic questions unrelated to the candidate's actual stack and projects.

Resume Summary:
- Target Role: ${resumeAnalysis.targetRole}
- Skills & Technologies: ${(resumeAnalysis.skillsDetected || []).join(', ')}
- Key Topics: ${(resumeAnalysis.keyTopics || []).join(', ')}
- Projects: ${(resumeAnalysis.projects || []).map((p) => `${p.name} (${(p.techStack || []).join(', ')}): ${p.summary}`).join(' | ') || (resumeAnalysis.projectFeedback || []).join(' ')}
- Experience Highlights: ${(resumeAnalysis.experienceHighlights || []).join('; ')}
- Resume Text Preview: ${resumeAnalysis.extractedTextPreview || ''}

Return ONLY valid JSON with 2-3 specific questions per category:
{
  "projectBased": [{ "question": string, "focusTopic": string, "reason": string }],
  "technical": [{ "question": string, "focusTopic": string, "reason": string }],
  "programming": [{ "question": string, "focusTopic": string, "reason": string }],
  "hr": [{ "question": string, "focusTopic": string, "reason": string }]
}
`.trim();

  const raw = await generateStructuredJson(prompt);
  return {
    projectBased: normalizeResumeQuestions(raw.projectBased),
    technical: normalizeResumeQuestions(raw.technical),
    programming: normalizeResumeQuestions(raw.programming),
    hr: normalizeResumeQuestions(raw.hr),
  };
}

export async function generateInterviewQuestionWithAI({
  jobRole,
  experienceLevel,
  difficulty,
  category,
  questionNumber,
  totalQuestions,
  previousQuestions = [],
}) {
  const prompt = `
You are an experienced technical interviewer conducting a structured campus placement / software engineering interview.
Generate question ${questionNumber} of ${totalQuestions}.

Interview Context:
- Target Job Role: ${jobRole}
- Experience Level: ${experienceLevel}
- Difficulty: ${difficulty}
- Category: ${category}
${previousQuestions.length > 0 ? `- Previously asked questions (DO NOT repeat):\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}` : ''}

Return ONLY valid JSON:
{
  "questionText": string (clear, realistic interview question appropriate for the category and difficulty),
  "expectedKeyPoints": string[] (3 to 5 concise technical/behavioral points a strong answer should cover)
}
`.trim();

  const raw = await generateStructuredJson(prompt);

  if (!raw.questionText || typeof raw.questionText !== 'string') {
    throw new ApiError(502, 'AI failed to generate a valid interview question.');
  }

  return {
    questionText: raw.questionText.trim(),
    expectedKeyPoints: normalizeStringArray(raw.expectedKeyPoints),
  };
}

export async function evaluateInterviewAnswerWithAI({
  jobRole,
  experienceLevel,
  difficulty,
  category,
  questionText,
  expectedKeyPoints,
  answerText,
}) {
  const prompt = `
You are an experienced engineering interviewer evaluating a candidate's response.
Grade fairly and constructively based strictly on the answer provided.

Context:
- Role: ${jobRole}
- Experience Level: ${experienceLevel}
- Difficulty: ${difficulty}
- Category: ${category}
- Question: ${questionText}
- Expected Key Points: ${expectedKeyPoints.join('; ')}
- Candidate Answer: ${answerText}

Return ONLY valid JSON:
{
  "technicalAccuracy": number (0 to 10),
  "explanationQuality": number (0 to 10),
  "communicationClarity": number (0 to 10),
  "completeness": number (0 to 10),
  "overallScore": number (0 to 100),
  "feedback": string (2-4 sentences of specific constructive feedback),
  "areasForImprovement": string[],
  "idealAnswerOutline": string (concise model answer outline)
}
`.trim();

  const raw = await generateStructuredJson(prompt);

  const technicalAccuracy = clampScore(raw.technicalAccuracy, 0, 10);
  const explanationQuality = clampScore(raw.explanationQuality, 0, 10);
  const communicationClarity = clampScore(raw.communicationClarity, 0, 10);
  const completeness = clampScore(raw.completeness, 0, 10);

  return {
    technicalAccuracy,
    explanationQuality,
    communicationClarity,
    completeness,
    overallScore:
      raw.overallScore !== undefined
        ? clampScore(raw.overallScore, 0, 100)
        : Math.round(((technicalAccuracy + explanationQuality + communicationClarity + completeness) / 40) * 100),
    feedback: String(raw.feedback || 'Evaluation completed.').trim(),
    areasForImprovement: normalizeStringArray(raw.areasForImprovement),
    idealAnswerOutline: String(raw.idealAnswerOutline || '').trim(),
  };
}

export async function generateInterviewSummaryWithAI({ session, answers }) {
  const formattedQA = answers
    .map(
      (a) =>
        `Q${a.questionNumber}: ${a.questionText}\nScore: ${a.evaluation?.overallScore ?? 0}/100\nFeedback: ${a.evaluation?.feedback || ''}`
    )
    .join('\n\n');

  const prompt = `
You are summarizing a completed mock interview session for a software engineering candidate.
Role: ${session.jobRole} | Level: ${session.experienceLevel} | Category: ${session.category} | Difficulty: ${session.difficulty}

Question-by-Question Evaluations:
${formattedQA}

Return ONLY valid JSON:
{
  "strengths": string[],
  "improvements": string[],
  "recommendation": string (clear 2-3 sentence summary of readiness and next steps)
}
`.trim();

  const raw = await generateStructuredJson(prompt);

  const count = answers.length || 1;
  const breakdown = {
    technicalAccuracy: Math.round(
      (answers.reduce((acc, a) => acc + (a.evaluation?.technicalAccuracy || 0), 0) / count) * 10
    ),
    explanationQuality: Math.round(
      (answers.reduce((acc, a) => acc + (a.evaluation?.explanationQuality || 0), 0) / count) * 10
    ),
    communicationClarity: Math.round(
      (answers.reduce((acc, a) => acc + (a.evaluation?.communicationClarity || 0), 0) / count) * 10
    ),
    completeness: Math.round(
      (answers.reduce((acc, a) => acc + (a.evaluation?.completeness || 0), 0) / count) * 10
    ),
  };

  const overallScore = Math.round(
    answers.reduce((acc, a) => acc + (a.evaluation?.overallScore || 0), 0) / count
  );

  return {
    overallScore,
    summary: {
      strengths: normalizeStringArray(raw.strengths),
      improvements: normalizeStringArray(raw.improvements),
      recommendation: String(raw.recommendation || 'Continue practicing structured technical explanations.').trim(),
      breakdown,
    },
  };
}

export async function transcribeAudioWithAI({ audioBuffer, mimeType }) {
  if (!audioBuffer || audioBuffer.length < 100) {
    throw new ApiError(400, 'Recorded audio is too short or empty. Please record your spoken answer again.');
  }

  if (customAudioTranscriber) {
    return customAudioTranscriber({ audioBuffer, mimeType });
  }

  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: [
        {
          inlineData: {
            mimeType,
            data: audioBuffer.toString('base64'),
          },
        },
        {
          text: `Transcribe the candidate's spoken technical interview answer accurately in English.
Observe ONLY objective speech characteristics (e.g., pacing, pauses, filler words, sentence clarity) — do NOT speculate on emotions or personality.
Return ONLY valid JSON:
{
  "transcript": string (exact transcription of spoken words, empty string if silent/inaudible),
  "isSilent": boolean,
  "speechObservations": string (1 short sentence on observable clarity, pacing, or pauses)
}`,
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    const parsedRaw = parseJsonResponse(response?.text);
    const parsed = Array.isArray(parsedRaw) ? parsedRaw[0] : parsedRaw;
    const transcript = String(parsed?.transcript || '').trim();
    const isSilent = Boolean(parsed?.isSilent) || transcript.length < 5;

    if (isSilent) {
      throw new ApiError(
        400,
        'No clear speech was detected in your recording. Please check your microphone and speak clearly before submitting.'
      );
    }

    return {
      transcript,
      isSilent: false,
      speechObservations: String(parsed?.speechObservations || 'Clear audible speech captured.').trim(),
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const status = err?.status === 429 ? 429 : 502;
    throw new ApiError(
      status,
      status === 429
        ? 'AI transcription rate limit reached. Please wait a moment and retry.'
        : 'Failed to transcribe recorded audio with Gemini. Please try submitting again.'
    );
  }
}

export async function generateVoiceInterviewQuestionWithAI({
  jobRole,
  targetCompany = '',
  interviewType = 'Mixed',
  difficulty = 'Intermediate',
  questionNumber,
  totalQuestions,
  previousQAs = [],
  lastEvaluation = null,
  resumeContext = null,
}) {
  const isFollowUp = questionNumber > 1 && Boolean(lastEvaluation);
  const lastQA = previousQAs[previousQAs.length - 1];

  const resumeBlock = resumeContext
    ? `
Candidate Resume Context:
- Target Role from Resume: ${resumeContext.targetRole || jobRole}
- Skills & Technologies: ${(resumeContext.skillsDetected || []).join(', ')}
- Key Topics: ${(resumeContext.keyTopics || []).join(', ')}
- Projects Summary: ${(resumeContext.projects || []).map((p) => `${p.name || p}: ${p.techStack?.join(', ') || ''}`).join(' | ') || (resumeContext.projectFeedback || []).join(' ')}
`
    : '';

  const adaptiveBlock = isFollowUp && lastQA
    ? `
Previous Question & Candidate Performance:
- Previous Question: ${lastQA.questionText}
- Candidate Transcript: ${lastQA.transcript}
- Score: ${lastEvaluation.overallScore}/100
- Missing Technical Points: ${(lastEvaluation.missingTechnicalPoints || []).join('; ') || 'None'}

ADAPTIVE INTERVIEWER INSTRUCTION:
- If the previous score >= 75, ask a deeper architectural, edge-case, or trade-off follow-up question building naturally on their answer or resume stack.
- If the previous score < 60, ask a simpler foundational or clarifying follow-up question to probe core understanding without repeating the previous question.
- Otherwise, transition smoothly to the next relevant topic for ${interviewType} (${targetCompany || jobRole}).
`
    : '';

  const prompt = `
You are a senior software engineering interviewer conducting a realistic spoken mock interview.
Generate spoken-friendly question ${questionNumber} of ${totalQuestions} (concise, natural to read aloud, 1-3 sentences).

Interview Setup:
- Interview Type: ${interviewType}
- Difficulty: ${difficulty}
- Target Job Role: ${jobRole}
- Target Company: ${targetCompany || 'General Software Engineering'}
${resumeBlock}
${previousQAs.length > 0 ? `- Previously asked questions (NEVER repeat):\n${previousQAs.map((q, i) => `${i + 1}. ${q.questionText}`).join('\n')}` : ''}
${adaptiveBlock}

Return ONLY valid JSON:
{
  "questionText": string,
  "categoryTag": string (e.g. "Technical", "Project-based", "Programming", "HR", or topic name),
  "expectedKeyPoints": string[] (3 to 5 key technical/behavioral points),
  "isFollowUp": boolean,
  "adaptiveReason": string (short explanation of why this question was chosen next),
  "sourceResumeTopics": string[] (resume technologies/topics referenced, empty if none)
}
`.trim();

  const raw = await generateStructuredJson(prompt);
  if (!raw?.questionText || typeof raw.questionText !== 'string') {
    throw new ApiError(502, 'AI failed to generate the next voice interview question.');
  }

  return {
    questionText: raw.questionText.trim(),
    categoryTag: String(raw.categoryTag || interviewType).trim(),
    expectedKeyPoints: normalizeStringArray(raw.expectedKeyPoints),
    isFollowUp: Boolean(raw.isFollowUp) || isFollowUp,
    adaptiveReason: String(raw.adaptiveReason || '').trim(),
    sourceResumeTopics: normalizeStringArray(raw.sourceResumeTopics),
  };
}

export async function evaluateVoiceAnswerWithAI({
  jobRole,
  targetCompany = '',
  interviewType,
  difficulty,
  questionText,
  expectedKeyPoints = [],
  transcript,
  speechObservations = '',
  resumeContext = null,
}) {
  const prompt = `
You are a senior technical interviewer evaluating a candidate's SPOKEN answer transcript.
Grade strictly and constructively based ONLY on the transcript and observable speech characteristics.
Do NOT claim to measure emotions, confidence, or personality from audio.

Context:
- Role: ${jobRole} (${targetCompany || 'Standard'})
- Interview Type: ${interviewType} | Difficulty: ${difficulty}
- Question: ${questionText}
- Expected Key Points: ${expectedKeyPoints.join('; ')}
- Candidate Spoken Transcript: "${transcript}"
- Observable Speech Notes: ${speechObservations}
${resumeContext ? `- Candidate Resume Skills: ${(resumeContext.skillsDetected || []).join(', ')}` : ''}

Return ONLY valid JSON:
{
  "technicalCorrectness": number (0 to 10),
  "conceptClarity": number (0 to 10),
  "relevance": number (0 to 10),
  "communicationClarity": number (0 to 10),
  "answerStructure": number (0 to 10),
  "overallScore": number (0 to 100),
  "explanation": string (clear 2-4 sentence evaluation explaining the score),
  "missingTechnicalPoints": string[],
  "betterSampleAnswer": string (concise, high-scoring spoken answer example),
  "speechCharacteristicsNote": string (objective communication feedback based strictly on structure, conciseness, and clarity)
}
`.trim();

  const raw = await generateStructuredJson(prompt);

  const technicalCorrectness = clampScore(raw.technicalCorrectness, 0, 10);
  const conceptClarity = clampScore(raw.conceptClarity, 0, 10);
  const relevance = clampScore(raw.relevance, 0, 10);
  const communicationClarity = clampScore(raw.communicationClarity, 0, 10);
  const answerStructure = clampScore(raw.answerStructure, 0, 10);

  const computedScore = Math.round(
    ((technicalCorrectness + conceptClarity + relevance + communicationClarity + answerStructure) / 50) * 100
  );

  return {
    technicalCorrectness,
    conceptClarity,
    relevance,
    communicationClarity,
    answerStructure,
    overallScore: raw.overallScore !== undefined ? clampScore(raw.overallScore, 0, 100) : computedScore,
    explanation: String(raw.explanation || 'Voice answer evaluated.').trim(),
    missingTechnicalPoints: normalizeStringArray(raw.missingTechnicalPoints),
    betterSampleAnswer: String(raw.betterSampleAnswer || '').trim(),
    speechCharacteristicsNote: String(
      raw.speechCharacteristicsNote || speechObservations || 'Evaluated based on transcript clarity and structure.'
    ).trim(),
  };
}

export async function generateVoiceInterviewReportWithAI({ session, qaItems, previousSession = null }) {
  const formatted = qaItems
    .map(
      (q) =>
        `Q${q.questionNumber}: ${q.questionText}\nTranscript: ${q.transcript}\nScore: ${q.feedback?.overallScore ?? 0}/100\nMissing: ${(q.feedback?.missingTechnicalPoints || []).join(', ')}`
    )
    .join('\n\n');

  const prompt = `
You are generating the final completion report for a spoken mock interview.
Role: ${session.jobRole} | Company: ${session.targetCompany || 'General'} | Type: ${session.interviewType} | Difficulty: ${session.difficulty}
${previousSession ? `Previous Completed Interview Score: ${previousSession.overallScore}/100 (${previousSession.interviewType})` : 'No previous voice interview on record.'}

Q&A Evaluations:
${formatted}

Return ONLY valid JSON:
{
  "strengths": string[],
  "improvements": string[],
  "strongestAnswers": string[] (e.g. "Q1: Clear explanation of..."),
  "weakestAnswers": string[] (e.g. "Q2: Missed..."),
  "incorrectOrIncomplete": string[],
  "recommendedTopicsToRevise": string[],
  "previousComparison": string (honest comparison with previous session, or note that this is the baseline session),
  "recommendation": string (2-3 sentence actionable readiness summary)
}
`.trim();

  const raw = await generateStructuredJson(prompt);
  const count = qaItems.length || 1;

  const technicalKnowledgeScore = Math.round(
    (qaItems.reduce(
      (acc, q) =>
        acc + ((q.feedback?.technicalCorrectness || 0) + (q.feedback?.conceptClarity || 0)) / 2,
      0
    ) /
      count) *
      10
  );
  const communicationScore = Math.round(
    (qaItems.reduce(
      (acc, q) =>
        acc + ((q.feedback?.communicationClarity || 0) + (q.feedback?.answerStructure || 0)) / 2,
      0
    ) /
      count) *
      10
  );
  const completenessScore = Math.round(
    (qaItems.reduce((acc, q) => acc + (q.feedback?.relevance || 0), 0) / count) * 10
  );

  const overallScore = Math.round(
    qaItems.reduce((acc, q) => acc + (q.feedback?.overallScore || 0), 0) / count
  );

  return {
    overallScore,
    summary: {
      strengths: normalizeStringArray(raw.strengths),
      improvements: normalizeStringArray(raw.improvements),
      technicalKnowledgeScore,
      communicationScore,
      completenessScore,
      strongestAnswers: normalizeStringArray(raw.strongestAnswers),
      weakestAnswers: normalizeStringArray(raw.weakestAnswers),
      incorrectOrIncomplete: normalizeStringArray(raw.incorrectOrIncomplete),
      recommendedTopicsToRevise: normalizeStringArray(raw.recommendedTopicsToRevise),
      previousComparison: String(
        raw.previousComparison ||
          (previousSession
            ? `Previous session scored ${previousSession.overallScore}%, current session scored ${overallScore}%.`
            : 'Baseline voice interview completed; future sessions will compare progress against this score.')
      ).trim(),
      recommendation: String(
        raw.recommendation || 'Review missing technical concepts and practice structured explanations.'
      ).trim(),
      breakdown: {
        technicalAccuracy: technicalKnowledgeScore,
        explanationQuality: Math.round(
          (qaItems.reduce((acc, q) => acc + (q.feedback?.conceptClarity || 0), 0) / count) * 10
        ),
        communicationClarity: communicationScore,
        completeness: completenessScore,
      },
    },
  };
}

export async function generateReadinessGuidanceWithAI({
  targetCompany,
  jobRole,
  scores,
  assessmentCoverage,
  metricsSnapshot,
  weakTopics,
  missingSkills,
  userSkills,
}) {
  const prompt = `
You are a senior engineering career coach and placement readiness advisor.
Generate a personalized, actionable placement roadmap based strictly on the student's REAL database metrics below.

Target:
- Company: ${targetCompany || 'General Software Engineering'}
- Role: ${jobRole}
- Candidate Listed Skills: ${userSkills.join(', ') || 'None listed'}

Real Metrics Snapshot:
- DSA Score: ${scores.dsaScore}/100 (${metricsSnapshot.totalDsaSolved}/${metricsSnapshot.totalDsaCatalog} solved; Easy ${metricsSnapshot.easySolved}, Medium ${metricsSnapshot.mediumSolved}, Hard ${metricsSnapshot.hardSolved})
- Technical Skills Score: ${assessmentCoverage.technicalAssessed ? `${scores.technicalSkillsScore}/100` : 'Not Assessed Yet (no technical interviews completed)'}
- Resume Compatibility Estimate: ${assessmentCoverage.resumeAssessed ? `${scores.resumeScore}/100` : 'Not Assessed Yet (no PDF resume uploaded)'}
- Communication Score: ${assessmentCoverage.communicationAssessed ? `${scores.communicationScore}/100` : 'Not Assessed Yet (no mock interviews completed)'}
- Weakest DSA Topics: ${weakTopics.join(', ') || 'None yet'}
- Missing Skills from Resume: ${missingSkills.join(', ') || 'None identified'}

Return ONLY valid JSON:
{
  "strengths": string[] (2 to 4 honest strengths grounded in metrics above),
  "weaknesses": string[] (2 to 4 clear gaps grounded in metrics above, mentioning unassessed areas if applicable),
  "roadmap": [
    {
      "phase": "Phase 1" | "Phase 2" | "Phase 3",
      "title": string,
      "focusAreas": string[],
      "targetOutcome": string
    }
  ],
  "dailyTasks": [
    {
      "task": string,
      "category": string ("DSA" | "Company Prep" | "Resume" | "Mock Interview" | "CS Fundamentals"),
      "priority": "High" | "Medium" | "Low",
      "estimatedMinutes": number
    }
  ],
  "nextRecommendedAction": string (1 clear sentence on what the student should do right now)
}
`.trim();

  const raw = await generateStructuredJson(prompt);

  return {
    strengths: normalizeStringArray(raw.strengths),
    weaknesses: normalizeStringArray(raw.weaknesses),
    roadmap: Array.isArray(raw.roadmap)
      ? raw.roadmap
          .filter((r) => r && r.title)
          .map((r, idx) => ({
            phase: String(r.phase || `Phase ${idx + 1}`).trim(),
            title: String(r.title).trim(),
            focusAreas: normalizeStringArray(r.focusAreas),
            targetOutcome: String(r.targetOutcome || '').trim(),
          }))
      : [],
    dailyTasks: Array.isArray(raw.dailyTasks)
      ? raw.dailyTasks
          .filter((t) => t && t.task)
          .map((t) => ({
            task: String(t.task).trim(),
            category: String(t.category || 'General').trim(),
            priority: ['High', 'Medium', 'Low'].includes(t.priority) ? t.priority : 'Medium',
            estimatedMinutes: clampScore(t.estimatedMinutes || 30, 10, 180),
          }))
      : [],
    nextRecommendedAction: String(
      raw.nextRecommendedAction || 'Solve 2 pending medium DSA questions and complete a voice mock interview.'
    ).trim(),
  };
}

export async function generatePlatformInsightsWithAI({
  leetcodeSummary,
  codeforcesSummary,
  algorithmicSummary,
}) {
  const prompt = `
You are a competitive programming coach helping a computer science student improve on LeetCode and Codeforces.
Analyze ONLY the verified statistics provided below. Do not invent unsolved problem counts or unrecorded contests.

LEETCODE METRICS:
${JSON.stringify(leetcodeSummary || { connected: false })}

CODEFORCES METRICS:
${JSON.stringify(codeforcesSummary || { connected: false })}

ALGORITHMIC SUMMARY:
${JSON.stringify(algorithmicSummary)}

Return STRICT JSON matching this schema:
{
  "summary": string (2 concise sentences summarizing current level and momentum),
  "recommendations": [
    {
      "title": string (short actionable title),
      "focusArea": string (e.g. "Dynamic Programming", "Contest Speed", "Medium Consistency"),
      "rationale": string (reference actual numbers from the input metrics),
      "actionPlan": string (concrete practice plan for the next 7-14 days),
      "priority": "High" | "Medium" | "Low"
    }
  ]
}
`.trim();

  const raw = await generateStructuredJson(prompt);
  const recs = Array.isArray(raw.recommendations)
    ? raw.recommendations
        .filter((r) => r && r.title)
        .slice(0, 5)
        .map((r) => ({
          title: String(r.title).trim(),
          focusArea: String(r.focusArea || 'Problem Solving').trim(),
          rationale: String(r.rationale || '').trim(),
          actionPlan: String(r.actionPlan || '').trim(),
          priority: ['High', 'Medium', 'Low'].includes(r.priority) ? r.priority : 'Medium',
        }))
    : [];

  return {
    summary: String(raw.summary || '').trim(),
    recommendations: recs,
  };
}
