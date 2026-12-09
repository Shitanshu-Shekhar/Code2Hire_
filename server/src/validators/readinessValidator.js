import { body, param } from 'express-validator';

export const analyzeReadinessValidator = [
  body('targetCompany')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Target company cannot exceed 100 characters.'),
  body('jobRole')
    .trim()
    .notEmpty()
    .withMessage('Target job role is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Target job role must be between 2 and 100 characters.'),
];

export const readinessIdValidator = [
  param('id').isMongoId().withMessage('Invalid readiness report ID.'),
];
