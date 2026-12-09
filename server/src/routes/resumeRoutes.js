import { Router } from 'express';
import {
  analyzeResume,
  listResumeAnalyses,
  getResumeAnalysis,
  deleteResumeAnalysis,
  generateResumeQuestions,
} from '../controllers/resumeController.js';
import { analyzeResumeValidator, resumeIdValidator } from '../validators/resumeValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { resumeUpload } from '../middleware/upload.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', protect, listResumeAnalyses);
router.get('/:id', protect, resumeIdValidator, validateRequest, getResumeAnalysis);
router.post(
  '/analyze',
  protect,
  aiLimiter,
  resumeUpload.single('resume'),
  analyzeResumeValidator,
  validateRequest,
  analyzeResume
);
router.post(
  '/:id/questions',
  protect,
  aiLimiter,
  resumeIdValidator,
  validateRequest,
  generateResumeQuestions
);
router.delete('/:id', protect, resumeIdValidator, validateRequest, deleteResumeAnalysis);

export default router;
