import { Router } from 'express';
import { listContests } from '../controllers/contestController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listContests);

export default router;
