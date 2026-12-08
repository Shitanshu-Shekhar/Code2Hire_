import { body, param } from 'express-validator';

export const updateCompanyProgressValidator = [
  param('slug').trim().notEmpty().withMessage('Company slug is required.'),
  body('completedChecklistIds')
    .optional()
    .isArray()
    .withMessage('completedChecklistIds must be an array of item IDs.'),
  body('notes')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 4000 })
    .withMessage('Notes cannot exceed 4000 characters.'),
];
