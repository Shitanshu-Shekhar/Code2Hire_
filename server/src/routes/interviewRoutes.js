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
  getVoiceInterviewMeta,
  listVoiceInterviewSessions,
  startVoiceInterviewSession,
  getVoiceInterviewSession,
  submitVoiceInterviewAnswer,
  completeVoiceInterviewEarly,
  getVoiceAnswerAudio,
  deleteVoiceInterviewSession,
} from '../controllers/voiceInterviewController.js';
import {
  startInterviewValidator,
  submitAnswerValidator,
  sessionIdValidator,
} from '../validators/interviewValidator.js';
import {
  startVoiceInterviewValidator,
  submitVoiceAnswerValidator,
  voiceSessionParamValidator,
  voiceAudioParamValidator,
} from '../validators/voiceInterviewValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { audioUpload } from '../middleware/upload.js';

const router = Router();

// Voice AI Mock Interview endpoints (must precede /:sessionId)
router.get('/voice/meta', protect, getVoiceInterviewMeta);
router.get('/voice', protect, listVoiceInterviewSessions);
router.post(
  '/voice/start',
  protect,
  aiLimiter,
  startVoiceInterviewValidator,
  validateRequest,
  startVoiceInterviewSession
);
router.get(
  '/voice/:sessionId',
  protect,
  voiceSessionParamValidator,
  validateRequest,
  getVoiceInterviewSession
);
router.post(
  '/voice/:sessionId/answer',
  protect,
  aiLimiter,
  audioUpload.single('audio'),
  submitVoiceAnswerValidator,
  validateRequest,
  submitVoiceInterviewAnswer
);
router.post(
  '/voice/:sessionId/complete',
  protect,
  aiLimiter,
  voiceSessionParamValidator,
  validateRequest,
  completeVoiceInterviewEarly
);
router.get(
  '/voice/:sessionId/audio/:questionNumber',
  protect,
  voiceAudioParamValidator,
  validateRequest,
  getVoiceAnswerAudio
);
router.delete(
  '/voice/:sessionId',
  protect,
  voiceSessionParamValidator,
  validateRequest,
  deleteVoiceInterviewSession
);

// Text Mock Interview endpoints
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
