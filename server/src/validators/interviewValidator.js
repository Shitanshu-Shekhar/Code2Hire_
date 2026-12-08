import { body, param } from 'express-validator';
import {
  EXPERIENCE_LEVELS,
  INTERVIEW_CATEGORIES,
  INTERVIEW_DIFFICULTIES,
} from '../models/InterviewSession.js';

export const startInterviewValidator = [
  body('jobRole')
    .trim()
    .notEmpty()
    .withMessage('Job role is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Job role must be between 2 and 100 characters.'),
  body('experienceLevel')
    .isIn(EXPERIENCE_LEVELS)
    .withMessage('Invalid experience level.'),
  body('difficulty')
    .isIn(INTERVIEW_DIFFICULTIES)
    .withMessage('Invalid difficulty level.'),
  body('category')
    .isIn(INTERVIEW_CATEGORIES)
    .withMessage('Invalid interview category.'),
  body('totalQuestions')
    .optional()
    .isInt({ min: 1, max: 8 })
    .withMessage('Total questions must be between 1 and 8.'),
];

export const submitAnswerValidator = [
  param('sessionId').isMongoId().withMessage('Invalid interview session ID.'),
  body('questionNumber')
    .isInt({ min: 1, max: 10 })
    .withMessage('Valid questionNumber is required.'),
  body('answerText')
    .trim()
    .notEmpty()
    .withMessage('Please enter your interview answer before submitting.')
    .isLength({ min: 5, max: 8000 })
    .withMessage('Answer must be between 5 and 8000 characters.'),
];

export const sessionIdValidator = [
  param('sessionId').isMongoId().withMessage('Invalid interview session ID.'),
];
