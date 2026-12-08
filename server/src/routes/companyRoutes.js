import { Router } from 'express';
import {
  listCompanies,
  getCompanyBySlug,
  updateCompanyProgress,
} from '../controllers/companyController.js';
import { updateCompanyProgressValidator } from '../validators/companyValidator.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listCompanies);
router.get('/:slug', protect, getCompanyBySlug);
router.put(
  '/:slug/progress',
  protect,
  updateCompanyProgressValidator,
  validateRequest,
  updateCompanyProgress
);

export default router;
