import { body } from 'express-validator';

export const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long.'),
  body('college').optional().trim().isLength({ max: 120 }).withMessage('College name is too long.'),
  body('degree').optional().trim().isLength({ max: 80 }).withMessage('Degree name is too long.'),
  body('graduationYear')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 2000, max: 2035 })
    .withMessage('Graduation year must be between 2000 and 2035.'),
  body('targetRole').optional().trim().isLength({ max: 80 }).withMessage('Target role is too long.'),
];

export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];
