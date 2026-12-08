import { body } from 'express-validator';

function isValidOptionalHttpUrl(val) {
  if (!val) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    throw new Error('URL must start with http:// or https://');
  }
}

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('college')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage('College name cannot exceed 120 characters.'),
  body('degree')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Degree cannot exceed 80 characters.'),
  body('graduationYear')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 2000, max: 2035 })
    .withMessage('Graduation year must be between 2000 and 2035.'),
  body('targetRole')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Target role cannot exceed 80 characters.'),
  body('technicalSkills')
    .optional()
    .isArray({ max: 40 })
    .withMessage('Technical skills must be an array of up to 40 skills.'),
  body('githubUrl').optional({ nullable: true }).trim().custom(isValidOptionalHttpUrl),
  body('linkedinUrl').optional({ nullable: true }).trim().custom(isValidOptionalHttpUrl),
];
