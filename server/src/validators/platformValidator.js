import { body, param, query } from 'express-validator';

const SAFE_HANDLE_REGEX = /^[a-zA-Z0-9._-]+$/;

export const verifyPlatformValidator = [
  body('platform')
    .isIn(['leetcode', 'codeforces'])
    .withMessage('Platform must be leetcode or codeforces.'),
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username or handle is required.')
    .isLength({ min: 1, max: 60 })
    .withMessage('Username must be between 1 and 60 characters.')
    .matches(SAFE_HANDLE_REGEX)
    .withMessage('Username contains invalid characters.'),
];

export const connectPlatformsValidator = [
  body('leetcodeUsername')
    .optional({ nullable: true })
    .trim()
    .custom((val) => {
      if (!val) return true;
      if (val.length > 60) throw new Error('LeetCode username cannot exceed 60 characters.');
      if (!SAFE_HANDLE_REGEX.test(val)) {
        throw new Error('LeetCode username contains invalid characters.');
      }
      return true;
    }),
  body('codeforcesHandle')
    .optional({ nullable: true })
    .trim()
    .custom((val) => {
      if (!val) return true;
      if (val.length > 60) throw new Error('Codeforces handle cannot exceed 60 characters.');
      if (!SAFE_HANDLE_REGEX.test(val)) {
        throw new Error('Codeforces handle contains invalid characters.');
      }
      return true;
    }),
];

export const syncPlatformsValidator = [
  body('platform')
    .optional()
    .isIn(['all', 'leetcode', 'codeforces'])
    .withMessage('Platform must be all, leetcode, or codeforces.'),
];

export const disconnectPlatformValidator = [
  param('platform')
    .isIn(['all', 'leetcode', 'codeforces'])
    .withMessage('Platform must be all, leetcode, or codeforces.'),
];

export const overviewQueryValidator = [
  query('range')
    .optional()
    .isIn(['7d', '30d', '90d', 'all'])
    .withMessage('Range must be 7d, 30d, 90d, or all.'),
];

export const contestsQueryValidator = [
  query('platform')
    .optional()
    .isIn(['all', 'leetcode', 'codeforces'])
    .withMessage('Platform filter must be all, leetcode, or codeforces.'),
];
