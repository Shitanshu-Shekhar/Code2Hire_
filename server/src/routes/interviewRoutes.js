import { Router } from 'express';
import {
  getInterviewMetadata,
  startInterviewSession,
  listInterviewSessions,
  getInterviewSession,
  submitInterviewAnswer,
  deleteInterviewSession,
} from '../controllers/interviewController.js';
import {
  startInterviewValidator,
  submitAnswerValidator,
  sessionIdValidator,
} from '../validators/interviewValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/meta', protect, getInterviewMetadata);
router.get('/', protect, listInterviewSessions);
router.get('/:sessionId', protect, sessionIdValidator, validateRequest, getInterviewSession);
router.post(
  '/start',
  protect,
  aiLimiter,
  startInterviewValidator,
  validateRequest,
  startInterviewSession
);
router.post(
  '/:sessionId/answer',
  protect,
  aiLimiter,
  submitAnswerValidator,
  validateRequest,
  submitInterviewAnswer
);
router.delete('/:sessionId', protect, sessionIdValidator, validateRequest, deleteInterviewSession);

export default router;
