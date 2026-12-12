import { body, param } from 'express-validator';

export const questionIdParamValidator = [
  param('questionId').isMongoId().withMessage('Invalid DSA question ID.'),
];

export const updateSheetQuestionValidator = [
  ...questionIdParamValidator,
  body('status')
    .isIn(['solved', 'unsolved', 'revision'])
    .withMessage('Status must be solved, unsolved, or revision.'),
];

export const resourceIdParamValidator = [
  param('resourceId')
    .trim()
    .notEmpty()
    .isLength({ max: 80 })
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Invalid learning resource ID.'),
];

export const updateCourseProgressValidator = [
  ...resourceIdParamValidator,
  body('completedModules')
    .optional()
    .isArray()
    .withMessage('completedModules must be an array.'),
  body('markComplete')
    .optional()
    .isBoolean()
    .withMessage('markComplete must be a boolean.'),
  body('lastModuleTitle')
    .optional()
    .isString()
    .isLength({ max: 160 }),
];
