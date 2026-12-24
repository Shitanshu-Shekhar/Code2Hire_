import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

function sanitizeSkills(rawSkills) {
  if (!Array.isArray(rawSkills)) return [];
  const seen = new Map();
  for (const item of rawSkills) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, clean.slice(0, 40));
    }
    if (seen.size >= 40) break;
  }
  return Array.from(seen.values());
}

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  res.status(200).json({
    success: true,
    data: { user: user.toSafeJSON() },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name',
    'college',
    'degree',
    'graduationYear',
    'targetRole',
    'technicalSkills',
    'githubUrl',
    'linkedinUrl',
    'avatarUrl',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] === undefined) continue;

    if (field === 'technicalSkills') {
      updates.technicalSkills = sanitizeSkills(req.body.technicalSkills);
    } else if (field === 'graduationYear') {
      const rawYear = req.body.graduationYear;
      updates.graduationYear =
        rawYear === null || rawYear === '' ? null : Number(rawYear);
    } else if (req.body[field] === null) {
      updates[field] = '';
    } else {
      updates[field] =
        typeof req.body[field] === 'string'
          ? req.body[field].trim()
          : req.body[field];
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    throw new ApiError(404, 'User not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: updatedUser.toSafeJSON() },
  });
});
