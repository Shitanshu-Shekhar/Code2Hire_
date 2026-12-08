import { asyncHandler } from '../utils/asyncHandler.js';
import { getStudentDashboard } from '../services/dashboardService.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const dashboard = await getStudentDashboard(req.user._id);
  res.status(200).json({
    success: true,
    data: dashboard,
  });
});
