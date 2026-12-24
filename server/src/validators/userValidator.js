import { body } from 'express-validator';

function parseHttpUrl(val) {
  const trimmed = String(val || '').trim();
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('URL must start with http:// or https://.');
  }
  return parsed;
}

function isValidGithubProfileUrl(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return true;
  let parsed;
  try {
    parsed = parseHttpUrl(trimmed);
  } catch {
    throw new Error('Enter a valid GitHub profile URL (e.g. https://github.com/username).');
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    throw new Error('GitHub URL must point to github.com (e.g. https://github.com/username).');
  }
  const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '');
  if (!cleanPath || /\s/.test(cleanPath)) {
    throw new Error('Include your GitHub username in the URL (e.g. https://github.com/username).');
  }
  return true;
}

function isValidLinkedinProfileUrl(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return true;
  let parsed;
  try {
    parsed = parseHttpUrl(trimmed);
  } catch {
    throw new Error('Enter a valid LinkedIn profile URL (e.g. https://linkedin.com/in/username).');
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) {
    throw new Error('LinkedIn URL must point to linkedin.com (e.g. https://linkedin.com/in/username).');
  }
  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  if (!/^\/(in|pub|company)\/[^/\s]+/i.test(cleanPath)) {
    throw new Error('LinkedIn profile URL should look like https://linkedin.com/in/username.');
  }
  return true;
}

function isValidAvatarUrl(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (trimmed.length > 300000) {
      throw new Error('Uploaded profile photo is too large. Please choose a smaller image.');
    }
    return true;
  }
  try {
    parseHttpUrl(trimmed);
    return true;
  } catch {
    throw new Error('Profile photo must be an image upload or a valid http(s) URL.');
  }
}

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),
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
    .isArray()
    .withMessage('Technical skills must be an array of strings.')
    .customSanitizer((arr) =>
      arr.map((s) => String(s ?? '').trim()).filter(Boolean)
    )
    .isArray({ max: 40 })
    .withMessage('Technical skills must be a list of at most 40 skills.'),
  body('technicalSkills.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage('Each skill must be between 1 and 40 characters.'),
  body('githubUrl').optional({ nullable: true }).trim().custom(isValidGithubProfileUrl),
  body('linkedinUrl').optional({ nullable: true }).trim().custom(isValidLinkedinProfileUrl),
  body('avatarUrl').optional({ nullable: true }).trim().custom(isValidAvatarUrl),
];
