
import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { upload } from '../middleware/upload.js';

import {
  getProviders,
  getProviderById,
  registerProvider,
  getMyProfile,
  updateMyProfile,
  resubmitProfile,
  getProvidersForAdmin,
  approveProvider,
  rejectProvider,
} from '../controllers/provider.controller.js';

const router = Router();

router.get('/', getProviders);
router.post('/register', authLimiter, upload.single('cnicImage'), registerProvider);

// Provider routes
router.get('/me', protect, authorize('provider'), getMyProfile);
router.put('/me', protect, authorize('provider'), updateMyProfile);
router.put('/me/resubmit', protect, authorize('provider'), upload.single('cnicImage'), resubmitProfile);

// Admin routes
router.get('/admin/list', protect, authorize('admin'), getProvidersForAdmin);
router.patch('/:id/approve', protect, authorize('admin'), approveProvider);
router.patch('/:id/reject', protect, authorize('admin'), rejectProvider);

// Keep this route last
router.get('/:id', getProviderById);

export default router;
