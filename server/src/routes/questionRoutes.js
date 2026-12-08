import { Router } from 'express';
import { getQuestions } from '../controllers/questionController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getQuestions);

export default router;
