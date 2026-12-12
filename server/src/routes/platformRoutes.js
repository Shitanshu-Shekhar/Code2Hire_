import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  connectPlatformsValidator,
  contestsQueryValidator,
  disconnectPlatformValidator,
  overviewQueryValidator,
  syncPlatformsValidator,
  verifyPlatformValidator,
} from '../validators/platformValidator.js';
import {
  connectPlatforms,
  disconnectPlatform,
  getCodeforcesProfile,
  getLeetCodeProfile,
  getPlatformInsights,
  getPlatformsContests,
  getPlatformsOverview,
  syncPlatforms,
  verifyPlatform,
} from '../controllers/platformController.js';

const router = Router();

router.use(protect);

router.post('/verify', verifyPlatformValidator, validateRequest, verifyPlatform);
router.post('/connect', connectPlatformsValidator, validateRequest, connectPlatforms);
router.get('/leetcode', getLeetCodeProfile);
router.get('/codeforces', getCodeforcesProfile);
router.get('/overview', overviewQueryValidator, validateRequest, getPlatformsOverview);
router.get('/contests', contestsQueryValidator, validateRequest, getPlatformsContests);
router.post('/sync', syncPlatformsValidator, validateRequest, syncPlatforms);
router.get('/insights', getPlatformInsights);
router.post('/insights', getPlatformInsights);
router.delete('/disconnect/:platform', disconnectPlatformValidator, validateRequest, disconnectPlatform);

export default router;
