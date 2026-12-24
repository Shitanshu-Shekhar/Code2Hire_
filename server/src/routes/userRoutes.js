import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { updateProfileValidator } from '../validators/userValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfileValidator, validateRequest, updateProfile);
router.patch('/profile', protect, updateProfileValidator, validateRequest, updateProfile);

export default router;
