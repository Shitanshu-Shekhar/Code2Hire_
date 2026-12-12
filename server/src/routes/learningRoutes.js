import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  getLearningOverview,
  patchCourseProgress,
  patchSheetQuestionStatus,
  toggleCourseBookmarkController,
  toggleSheetQuestionBookmarkController,
} from '../controllers/learningController.js';
import {
  questionIdParamValidator,
  resourceIdParamValidator,
  updateCourseProgressValidator,
  updateSheetQuestionValidator,
} from '../validators/learningValidator.js';

const router = Router();

router.use(protect);

router.get('/', getLearningOverview);
router.patch(
  '/questions/:questionId',
  updateSheetQuestionValidator,
  validateRequest,
  patchSheetQuestionStatus
);
router.post(
  '/questions/:questionId/bookmark',
  questionIdParamValidator,
  validateRequest,
  toggleSheetQuestionBookmarkController
);
router.patch(
  '/courses/:resourceId',
  updateCourseProgressValidator,
  validateRequest,
  patchCourseProgress
);
router.post(
  '/courses/:resourceId/bookmark',
  resourceIdParamValidator,
  validateRequest,
  toggleCourseBookmarkController
);

export default router;
