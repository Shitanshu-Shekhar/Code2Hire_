import { Router } from 'express';
import {
  getReadinessOverview,
  analyzeReadiness,
  deleteReadinessReport,
} from '../controllers/readinessController.js';
import {
  analyzeReadinessValidator,
  readinessIdValidator,
} from '../validators/readinessValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', protect, getReadinessOverview);
router.post(
  '/analyze',
  protect,
  aiLimiter,
  analyzeReadinessValidator,
  validateRequest,
  analyzeReadiness
);
router.delete('/:id', protect, readinessIdValidator, validateRequest, deleteReadinessReport);

export default router;
