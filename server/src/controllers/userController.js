import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user.toSafeJSON() },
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
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'technicalSkills' && Array.isArray(req.body[field])) {
        updates[field] = [...new Set(req.body[field].map((s) => String(s).trim()).filter(Boolean))];
      } else if (field === 'graduationYear') {
        updates[field] = req.body[field] ? Number(req.body[field]) : null;
      } else {
        updates[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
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
