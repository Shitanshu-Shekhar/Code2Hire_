import { Router } from 'express';
import { upsertQuestionProgress } from '../controllers/progressController.js';
import { updateProgressValidator } from '../validators/progressValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.put('/:questionId', protect, updateProgressValidator, validateRequest, upsertQuestionProgress);

export default router;
