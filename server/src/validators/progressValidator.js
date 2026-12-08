import { body, param } from 'express-validator';

export const updateProgressValidator = [
  param('questionId').isMongoId().withMessage('Invalid question ID.'),
  body('status')
    .optional()
    .isIn(['pending', 'solved'])
    .withMessage('Status must be pending or solved.'),
  body('solutionUrl')
    .optional({ nullable: true })
    .trim()
    .custom((val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        throw new Error('Solution URL must be a valid http or https link.');
      }
    }),
  body('notes')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 4000 })
    .withMessage('Notes cannot exceed 4000 characters.'),
];
