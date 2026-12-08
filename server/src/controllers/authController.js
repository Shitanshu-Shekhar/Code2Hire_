import { asyncHandler } from '../utils/asyncHandler.js';
import { registerStudent, loginStudent } from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerStudent(req.body);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginStudent(req.body);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user, token },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user.toSafeJSON() },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  // Stateless JWT logout; client removes stored token.
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});
