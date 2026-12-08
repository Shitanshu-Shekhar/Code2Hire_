import { asyncHandler } from '../utils/asyncHandler.js';
import { getUpcomingContests } from '../services/contestService.js';

export const listContests = asyncHandler(async (req, res) => {
  const { platform = '', refresh = '' } = req.query;
  const data = await getUpcomingContests({
    platform,
    forceRefresh: refresh === 'true',
  });

  res.status(200).json({
    success: true,
    data,
  });
});
