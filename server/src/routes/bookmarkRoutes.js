import { Router } from 'express';
import {
  listBookmarks,
  toggleBookmark,
  deleteBookmark,
} from '../controllers/bookmarkController.js';
import {
  toggleBookmarkValidator,
  deleteBookmarkValidator,
} from '../validators/bookmarkValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listBookmarks);
router.post('/toggle', protect, toggleBookmarkValidator, validateRequest, toggleBookmark);
router.delete('/:id', protect, deleteBookmarkValidator, validateRequest, deleteBookmark);

export default router;
