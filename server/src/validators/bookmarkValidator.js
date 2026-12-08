import { body, param } from 'express-validator';

export const toggleBookmarkValidator = [
  body('itemType')
    .isIn(['question', 'company'])
    .withMessage('itemType must be question or company.'),
  body('itemId').isMongoId().withMessage('Valid itemId is required.'),
  body('note')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 500 })
    .withMessage('Bookmark note cannot exceed 500 characters.'),
];

export const deleteBookmarkValidator = [
  param('id').isMongoId().withMessage('Invalid bookmark ID.'),
];
