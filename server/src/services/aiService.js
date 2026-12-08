import { GoogleGenAI } from '@google/genai';
import env from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let customJsonGenerator = null;

export function setAiJsonGeneratorForTesting(fn) {
  customJsonGenerator = fn;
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

export async function analyzeResumeWithAI({ resumeText, targetRole, jobDescription }) {
  const truncatedResume = resumeText.slice(0, 14000);
  const truncatedJD = (jobDescription || '').slice(0, 5000);

  const prompt = `
You are a senior software engineering hiring manager and technical resume reviewer.
Analyze the candidate's resume text for the target job role${truncatedJD ? ' and job description' : ''}.

IMPORTANT RULES:
- Be objective, honest, and grounded strictly in the provided resume text. Do not invent skills or projects not present in the resume.
- Compatibility score (0-100) is an AI-generated resume compatibility estimate, NOT an official ATS score.
- Return ONLY valid JSON matching this exact structure:
{
  "compatibilityScore": number (0 to 100),
  "skillsDetected": string[],
  "missingSkills": string[],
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
