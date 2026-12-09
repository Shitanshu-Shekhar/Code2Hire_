import { body, param } from 'express-validator';
import { VOICE_DIFFICULTIES, VOICE_INTERVIEW_TYPES } from '../models/InterviewSession.js';

export const startVoiceInterviewValidator = [
  body('interviewType')
    .isIn(VOICE_INTERVIEW_TYPES)
    .withMessage('Invalid interview type.'),
  body('difficulty')
    .isIn(VOICE_DIFFICULTIES)
    .withMessage('Invalid difficulty level.'),
  body('jobRole')
    .trim()
    .notEmpty()
    .withMessage('Job role is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Job role must be between 2 and 100 characters.'),
  body('targetCompany')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Target company cannot exceed 100 characters.'),
  body('totalQuestions')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Number of questions must be between 1 and 10.'),
  body('durationMinutes')
    .optional()
    .isInt({ min: 5, max: 60 })
    .withMessage('Interview duration must be between 5 and 60 minutes.'),
  body('resumeAnalysisId')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid resumeAnalysisId.'),
];

export const submitVoiceAnswerValidator = [
  param('sessionId').isMongoId().withMessage('Invalid interview session ID.'),
  body('questionNumber')
    .isInt({ min: 1, max: 10 })
    .withMessage('Valid questionNumber is required.'),
  body('durationSeconds')
    .optional()
    .isFloat({ min: 0, max: 1800 })
    .withMessage('Invalid audio duration.'),
];

export const voiceSessionParamValidator = [
  param('sessionId').isMongoId().withMessage('Invalid interview session ID.'),
];

export const voiceAudioParamValidator = [
  param('sessionId').isMongoId().withMessage('Invalid interview session ID.'),
  param('questionNumber').isInt({ min: 1, max: 10 }).withMessage('Invalid question number.'),
];
