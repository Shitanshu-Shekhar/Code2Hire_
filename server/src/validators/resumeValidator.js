import { body, param } from 'express-validator';

export const analyzeResumeValidator = [
  body('targetRole')
    .trim()
    .notEmpty()
    .withMessage('Target job title is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Target job title must be between 2 and 100 characters.'),
  body('jobDescription')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 8000 })
    .withMessage('Job description cannot exceed 8000 characters.'),
];

export const resumeIdValidator = [
  param('id').isMongoId().withMessage('Invalid resume analysis ID.'),
];
